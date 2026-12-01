<p align="center">
  <img src="icons/icon128.png" alt="Softhue icon" width="84" />
</p>

<h1 align="center">Softhue – Minimal Theme for Gemini™</h1>

<p align="center">
  A calm, minimal Chrome extension (Manifest V3) for <code>https://gemini.google.com/*</code> featuring clean themes, light/dark control, bundled offline fonts, and adjustable reading width. No tracking, no network requests, and no data collected.
</p>

![Softhue — A calmer, minimal look for Gemini™](assets/softhue-banner.png)

![Softhue Custom Theme — Popup controls with automatic light and dark modes](assets/softhue-custom-theme.png)

## Features

- **Curated & Custom Themes**
  - **Paper** *(default)*: Warm ivory (`#faf9f5`) / charcoal (`#262624`) palette with serif responses and a clay accent.
  - **Mono**: Neutral greys with no colour distractions and crisp sans-serif typography.
  - **Custom**: Pair one of four background tones (**Warm**, **Neutral**, **Cool**, **Sage**) with preset accent swatches (**Ink**, **Clay**, **Blue**, **Teal**, **Green**, **Violet**, **Pink**, **Amber**) or any colour from the colour picker. Dark-mode accents and high-contrast foreground (`onAccent`) colours are computed automatically.
- **Appearance Control**
  - **Same as Gemini** *(default)*: Follows Gemini's own theme setting.
  - **Light** / **Dark**: Forces light or dark mode across Gemini.
- **Bundled Typography**
  - Choose between **Theme default**, **Serif** (Source Serif 4), **Sans** (Inter), or **System** UI fonts, paired with **JetBrains Mono** for code.
  - All font files (`.woff2`) ship directly inside the extension—instant loading with zero external font requests.
- **Reading Width**
  - **Narrow** (`600px` column) for focused reading of long responses.
  - **Default** (Gemini's `708px` column).
  - **Wide** (`920px` column) for code, tables, and large screens.
- **Instant Toggle & Zero Flash**
  - Enable or disable the theme anytime from the popup switch.
  - Settings sync via `chrome.storage.sync` and are cached in `localStorage` so styles apply synchronously at `document_start` without flashing the default UI.
- **Privacy First**
  - Uses only the `storage` permission and runs exclusively on `https://gemini.google.com/*`.

## Installation (Load Unpacked)

Requires Google Chrome (or a Chromium-based browser) version **111** or higher.

1. Clone or download this repository:
   ```bash
   git clone https://github.com/isuryaprakashh/softhue.git
   ```
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `softhue` project folder (containing `manifest.json`).
5. Open [gemini.google.com](https://gemini.google.com/) and click the **Softhue** toolbar icon to customize your theme.

## Project Structure

```text
.
├── manifest.json   # Extension manifest (MV3)
├── popup.html      # Extension popup UI
├── popup.js        # Popup state management and chrome.storage.sync persistence
├── ui.css          # Popup styling
├── content.js      # Applies attributes, CSS variables, scheme sync, and localStorage cache
├── themes.js       # Theme presets, tones, accents, and palette generation helpers
├── styles.css      # Core Gemini theme overrides, tokens, fonts, and width rules
├── README.md       # Project documentation
├── assets/         # README banner and preview screenshots
├── fonts/          # Bundled WOFF2 fonts (Inter, Source Serif 4, JetBrains Mono) & licenses
└── icons/          # Extension icons (16, 32, 48, 128 px)
```

## Fonts & Third-Party Licenses

This extension bundles Latin subsets of the following open-source typefaces under the **SIL Open Font License 1.1** (see `fonts/LICENSE-*.txt` for full license texts):

- **Inter** (`fonts/LICENSE-Inter.txt`)
- **Source Serif 4** (`fonts/LICENSE-SourceSerif4.txt`)
- **JetBrains Mono** (`fonts/LICENSE-JetBrainsMono.txt`)
