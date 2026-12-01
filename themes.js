// Shared by the popup and the content script.
// Presets mirror section 2 of styles.css. The custom theme is just { tone, accent };
// everything else (dark mode, icon colour on the accent, inline code) is derived here.

const GM_THEMES = {
  paper: {
    name: 'Paper',
    blurb: 'Warm ivory & charcoal, serif answers',
    light: { bg: '#faf9f5', accent: '#b85838' },
    dark: { bg: '#262624' },
  },
  mono: {
    name: 'Mono',
    blurb: 'Neutral greys, no colour, crisp sans',
    light: { bg: '#ffffff', accent: '#111111' },
    dark: { bg: '#161616' },
  },
};

// Background tones for the custom theme (light + dark base colours)
const GM_TONES = {
  warm: {
    name: 'Warm',
    light: { bg: '#faf9f5', sidebar: '#f5f4ed', surface: '#ffffff', bubble: '#f0eee6', text: '#141413', codeBg: '#f5f4ed' },
    dark:  { bg: '#262624', sidebar: '#1f1e1d', surface: '#30302e', bubble: '#141413', text: '#f0eee6', codeBg: '#1f1e1d' },
  },
  neutral: {
    name: 'Neutral',
    light: { bg: '#ffffff', sidebar: '#f6f6f6', surface: '#ffffff', bubble: '#f1f1f1', text: '#111111', codeBg: '#f6f6f6' },
    dark:  { bg: '#161616', sidebar: '#101010', surface: '#1e1e1e', bubble: '#242424', text: '#ececec', codeBg: '#101010' },
  },
  cool: {
    name: 'Cool',
    light: { bg: '#f8fafc', sidebar: '#f1f5f9', surface: '#ffffff', bubble: '#e9eff5', text: '#0f172a', codeBg: '#f1f5f9' },
    dark:  { bg: '#0f172a', sidebar: '#0b1120', surface: '#1e293b', bubble: '#1a2538', text: '#e2e8f0', codeBg: '#0b1120' },
  },
  sage: {
    name: 'Sage',
    light: { bg: '#f7f8f5', sidebar: '#eff1ec', surface: '#ffffff', bubble: '#e8ebe3', text: '#1a1d18', codeBg: '#eff1ec' },
    dark:  { bg: '#1c1f1b', sidebar: '#161815', surface: '#272b26', bubble: '#121411', text: '#e8ebe3', codeBg: '#161815' },
  },
};

// Accent swatches ('ink' = use the text colour: black in light, near-white in dark)
const GM_ACCENTS = [
  ['ink', 'Ink'],
  ['#b85838', 'Clay'],
  ['#2563eb', 'Blue'],
  ['#0f766e', 'Teal'],
  ['#16a34a', 'Green'],
  ['#7c3aed', 'Violet'],
  ['#db2777', 'Pink'],
  ['#d97706', 'Amber'],
];

const GM_CUSTOM_DEFAULT = { tone: 'neutral', accent: '#2563eb' };

const GM_DEFAULTS = {
  enabled: true,
  theme: 'paper',
  appearance: 'gemini', // gemini (follow Gemini's own setting) | light | dark
  font: 'theme',
  width: 'default',
  custom: null,
};

/* ---------- colour helpers ---------- */
function gmHexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function gmRgbToHex(rgb) {
  return '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}
// gmMix(a, b, t): t = share of a (0..1)
function gmMix(a, b, t) {
  const A = gmHexToRgb(a), B = gmHexToRgb(b);
  return gmRgbToHex(A.map((v, i) => v * t + B[i] * (1 - t)));
}
function gmLuminance(hex) {
  const [r, g, b] = gmHexToRgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
// Pick whichever of white / near-black gives the higher contrast on the accent (WCAG ratio).
const gmContrast = (a, b) => { const [x, y] = [gmLuminance(a), gmLuminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const gmOnColor = (hex) => (gmContrast(hex, '#ffffff') >= gmContrast(hex, '#111111') ? '#ffffff' : '#111111');

/* ---------- custom theme → full light + dark palette ---------- */
function gmBuildCustom(custom) {
  const c = { ...GM_CUSTOM_DEFAULT, ...(custom || {}) };
  const tone = GM_TONES[c.tone] || GM_TONES.neutral;
  const out = {};
  for (const mode of ['light', 'dark']) {
    const t = tone[mode];
    const accent = c.accent === 'ink' ? t.text
      : mode === 'light' ? c.accent
      : gmMix(c.accent, '#ffffff', 0.8); // a touch lighter on dark backgrounds
    out[mode] = {
      ...t,
      accent,
      onAccent: gmOnColor(accent),
      inlineCode: c.accent === 'ink' ? t.text : gmMix(accent, t.text, 0.78),
    };
  }
  return out;
}
