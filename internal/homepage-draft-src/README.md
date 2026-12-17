# MIWorks homepage draft v1 (static HTML/CSS)

- `python3 build.py` regenerates the Korean pages (`index.html`, `about.html`, `capabilities.html`, `partners.html`, `contact.html`) and the English pages in `en/` (content in `build_en.py`). Shared header/footer, the KO/EN switch and per-language UI strings (`UI`) live in `build.py`.
- Screenshots: `node shoot.js <outdir>` (Korean) and `node shoot.js <outdir> all en` (English).
- `styles.css`: all styles. Base is black/white; the only colour is `--accent` (2020 site blue `#0062db`) used for the eyebrow dots, required-field marks and step 01 dot. Set `--accent: var(--ink);` to remove it.
- Instagram link (header icon, footer button, contact row) comes from `INSTAGRAM_URL` / `INSTAGRAM_HANDLE` in `build.py`; in the real CMS this is the editable SNS link.
- Photos are `.ph` placeholders labelled with the photo each slot needs; partner names are text wordmarks pending logo-use consent.
- Fonts (bundled, OFL): Pretendard (Korean), Work Sans (English display, 2020 site font). Logo: `assets/logo.svg`, `assets/logo-white.svg` (2024 logo).
- Screenshots: `npm i playwright-core@1.49 && node shoot.js <outdir>` (uses system Chrome at /usr/local/bin/google-chrome; 1440px desktop, 390px mobile @2x).
