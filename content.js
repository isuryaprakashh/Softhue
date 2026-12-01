// Softhue — content script
// styles.css applies the default theme on its own and ships its own fonts (no network).
// This script:
//   1. mirrors popup settings onto <html> as data-gm-* attributes (instantly, from a cache)
//   2. pushes custom-theme colours as --gmc-* variables
//   3. forces body.dark-theme / body.light-theme when Appearance is Light or Dark

const DEFAULTS = {
  enabled: true,
  theme: 'paper',        // paper | mono | custom
  appearance: 'gemini',  // gemini (follow Gemini's own setting) | light | dark
  font: 'theme',         // theme | serif | sans | system
  width: 'default',      // narrow | default | wide
  custom: null,
};

const CUSTOM_KEYS = ['bg', 'sidebar', 'surface', 'bubble', 'text', 'accent', 'onAccent', 'codeBg', 'inlineCode'];

const root = document.documentElement;
let settings = { ...DEFAULTS };

/* ---------- attributes + custom variables ---------- */
function applyAttributes() {
  root.toggleAttribute('data-gm-off', !settings.enabled);
  root.setAttribute('data-gm-theme', settings.theme);
  root.setAttribute('data-gm-width', settings.width);
  if (settings.font && settings.font !== 'theme') root.setAttribute('data-gm-font', settings.font);
  else root.removeAttribute('data-gm-font');

  // Custom theme: the popup stores only { tone, accent }; gmBuildCustom (themes.js)
  // expands it into full light + dark palettes. (Older saves with full palettes still work.)
  if (settings.theme === 'custom') {
    const c = settings.custom;
    const palette = c && c.light && c.dark ? c : gmBuildCustom(c);
    for (const mode of ['light', 'dark']) {
      const p = mode === 'light' ? 'l' : 'd';
      for (const k of CUSTOM_KEYS) {
        const v = palette[mode][k];
        if (v) root.style.setProperty(`--gmc-${p}-${k}`, v);
        else root.style.removeProperty(`--gmc-${p}-${k}`);
      }
    }
  }
}

/* ---------- appearance: Light / Dark / Follow Gemini ---------- */
// Gemini puts its own choice on <body> as dark-theme / light-theme. We remember that
// ("geminiScheme") so "Follow Gemini" or switching the extension off can restore it.
let geminiScheme = null;
let lastApplied = null;
let flips = 0;
let flipWindow = Date.now();

const schemeOf = (body) =>
  body.classList.contains('dark-theme') ? 'dark' : body.classList.contains('light-theme') ? 'light' : null;

function wantedScheme() {
  if (settings.enabled && (settings.appearance === 'light' || settings.appearance === 'dark')) return settings.appearance;
  return geminiScheme; // follow Gemini (its own setting can be Light, Dark or System)
}

function syncScheme() {
  const body = document.body;
  if (!body) return;
  const current = schemeOf(body);
  if (geminiScheme === null) geminiScheme = current;

  const want = wantedScheme();
  if (!want || want === current) { lastApplied = current; return; }

  // Safety valve: if Gemini keeps fighting back, stop instead of looping.
  const now = Date.now();
  if (now - flipWindow > 2000) { flips = 0; flipWindow = now; }
  if (++flips > 20) return;

  lastApplied = want;
  body.classList.remove(want === 'dark' ? 'light-theme' : 'dark-theme');
  body.classList.add(`${want}-theme`);
}

function watchBody(body) {
  new MutationObserver(() => {
    const current = schemeOf(body);
    // A class change we didn't make = Gemini changed its own theme setting.
    if (current && current !== lastApplied) geminiScheme = current;
    syncScheme();
  }).observe(body, { attributes: true, attributeFilter: ['class'] });
  syncScheme();
}

function whenBodyReady(cb) {
  if (document.body) return cb(document.body);
  const obs = new MutationObserver(() => {
    if (document.body) { obs.disconnect(); cb(document.body); }
  });
  obs.observe(root, { childList: true });
}

/* ---------- wire up ---------- */
const THEMES = ['paper', 'mono', 'custom'];

// A copy of the last settings is kept in this page's localStorage so the right theme is
// applied synchronously at document_start (chrome.storage is async → would flash the default).
const CACHE_KEY = 'gm-ui-settings';
const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || null; } catch { return null; } };
const writeCache = (s) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(s)); } catch { /* storage blocked */ } };

function apply(next) {
  settings = { ...DEFAULTS, ...next };
  if (!THEMES.includes(settings.theme)) settings.theme = 'paper'; // e.g. a removed preset
  if (!['gemini', 'light', 'dark'].includes(settings.appearance)) settings.appearance = 'gemini'; // old "system" value
  applyAttributes();
  syncScheme();
}

const cached = readCache();
if (cached) apply(cached); // instant, before first paint

chrome.storage.sync.get(DEFAULTS, (s) => { apply(s); writeCache(settings); });

// Live updates from the popup: apply the changed keys directly (no extra storage read).
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  const next = { ...settings };
  for (const [key, { newValue }] of Object.entries(changes)) {
    next[key] = newValue === undefined ? DEFAULTS[key] : newValue;
  }
  apply(next);
  writeCache(settings);
});
whenBodyReady(watchBody);
