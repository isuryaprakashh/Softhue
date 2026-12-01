const $ = (id) => document.getElementById(id);
const el = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };

const APPEARANCE_NAMES = { light: 'Always light', dark: 'Always dark', gemini: 'Same as Gemini' };
const WIDTH_HINTS = {
  narrow: 'Shorter lines, easier to read long answers.',
  default: "Gemini's own column width.",
  wide: 'More room for code, tables and big screens.',
};

let state = { ...GM_DEFAULTS };

/* ---------- helpers ---------- */
// The custom theme is only { tone, accent }. Older saves stored full palettes; keep their accent.
function customSettings() {
  const c = state.custom;
  if (!c) return { ...GM_CUSTOM_DEFAULT };
  if (c.light) return { ...GM_CUSTOM_DEFAULT, accent: c.light.accent || GM_CUSTOM_DEFAULT.accent };
  return { ...GM_CUSTOM_DEFAULT, ...c };
}

function swatch(lightBg, darkBg, accent) {
  const sw = el('span', 'sw');
  const l = el('i'); l.style.background = lightBg;
  const d = el('i'); d.style.background = darkBg;
  sw.append(l, d);
  if (accent) { const dot = el('b'); dot.style.background = accent; sw.append(dot); }
  return sw;
}

/* ---------- theme tiles ---------- */
function renderThemes() {
  const wrap = $('themes');
  wrap.replaceChildren();
  const custom = gmBuildCustom(customSettings());
  const tiles = [
    ...Object.entries(GM_THEMES).map(([id, t]) => [id, t.name, t.blurb, swatch(t.light.bg, t.dark.bg, t.light.accent)]),
    ['custom', 'Custom', 'Pick an accent and a background', swatch(custom.light.bg, custom.dark.bg, custom.light.accent)],
  ];
  for (const [id, name, blurb, sw] of tiles) {
    const b = el('button', 'theme');
    b.title = blurb;
    b.setAttribute('aria-pressed', String(state.theme === id));
    b.append(sw, document.createTextNode(name));
    b.addEventListener('click', () =>
      save(id === 'custom' ? { theme: 'custom', custom: customSettings() } : { theme: id }));
    wrap.append(b);
  }
}

/* ---------- custom panel: accent + background ---------- */
function renderCustom() {
  const panel = $('custom');
  panel.hidden = state.theme !== 'custom';
  if (panel.hidden) return;
  const c = customSettings();

  const accents = $('accents');
  accents.replaceChildren();
  let matched = false;
  for (const [value, name] of GM_ACCENTS) {
    const b = el('button', 'dot' + (value === 'ink' ? ' ink' : ''));
    if (value !== 'ink') b.style.background = value;
    b.title = name;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', name);
    const on = c.accent.toLowerCase() === value;
    if (on) matched = true;
    b.setAttribute('aria-checked', String(on));
    b.addEventListener('click', () => saveCustom({ accent: value }));
    accents.append(b);
  }
  // "any colour" picker
  const pick = el('label', 'dot pick');
  pick.title = 'Any colour';
  const input = el('input');
  input.type = 'color';
  input.setAttribute('aria-label', 'Pick any accent colour');
  input.value = c.accent === 'ink' ? '#2563eb' : c.accent;
  if (!matched) { pick.style.background = c.accent; pick.setAttribute('aria-checked', 'true'); }
  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => saveCustom({ accent: input.value.toLowerCase() }), 200);
  });
  pick.append(input);
  accents.append(pick);

  const tones = $('tones');
  tones.replaceChildren();
  for (const [id, tone] of Object.entries(GM_TONES)) {
    const b = el('button', 'tone');
    b.title = tone.name;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(c.tone === id));
    b.append(swatch(tone.light.bg, tone.dark.bg), document.createTextNode(tone.name));
    b.addEventListener('click', () => saveCustom({ tone: id }));
    tones.append(b);
  }
}

/* ---------- render ---------- */
function render() {
  $('enabled').checked = state.enabled;
  document.body.classList.toggle('disabled', !state.enabled);
  for (const id of ['appearance', 'width']) {
    for (const btn of $(id).querySelectorAll('button')) {
      btn.setAttribute('aria-checked', String(btn.dataset.v === state[id]));
    }
  }
  $('appearance-name').textContent = APPEARANCE_NAMES[state.appearance];
  $('width-hint').textContent = WIDTH_HINTS[state.width];
  $('font').value = state.font;
  renderThemes();
  renderCustom();
}

function save(patch) {
  state = { ...state, ...patch };
  chrome.storage.sync.set(patch);
  render();
}
const saveCustom = (patch) => save({ theme: 'custom', custom: { ...customSettings(), ...patch } });

/* ---------- init ---------- */
chrome.storage.sync.get(GM_DEFAULTS, (s) => {
  state = { ...GM_DEFAULTS, ...s };
  if (state.theme !== 'custom' && !GM_THEMES[state.theme]) state.theme = 'paper';
  if (!APPEARANCE_NAMES[state.appearance]) state.appearance = 'gemini'; // old "system" value
  if (!WIDTH_HINTS[state.width]) state.width = 'default';
  render();
});

$('enabled').addEventListener('change', (e) => save({ enabled: e.target.checked }));
$('font').addEventListener('change', (e) => save({ font: e.target.value }));
for (const id of ['appearance', 'width']) {
  $(id).addEventListener('click', (e) => {
    const v = e.target.closest('button')?.dataset.v;
    if (v) save({ [id]: v });
  });
}
