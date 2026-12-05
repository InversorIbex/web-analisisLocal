<div align="center">

<img src="assets/candy.svg" width="90" alt="Candy">

# VistaLocal · website

**Landing page of [VistaLocal](https://github.com/InversorIbex/analisislocal), the free and open-source trading charts app that lives on your computer.**

🌐 https://inversoribex.github.io/web-analisisLocal/

English · Español · Português · Türkçe · Deutsch · Français · Italiano · 日本語 · 한국어 · 简体中文 · Bahasa Indonesia · Tiếng Việt · हिन्दी

</div>

## How it works / Cómo funciona

- Static site, no frameworks, no trackers, no external fonts.
- `template.html` + `i18n/<lang>.json` → `node build.mjs` generates `index.html` (English) and one folder per language, plus `sitemap.xml` and `robots.txt`.
- The generated files are committed, so GitHub Pages can serve the repository root directly (Settings → Pages → Deploy from branch `main`, folder `/`).

## Add or fix a translation / Añadir o corregir un idioma

1. Copy `i18n/en.json` to `i18n/<code>.json` and translate the values (keep the keys).
2. Add the language to `IDIOMAS` in `build.mjs`.
3. Run `node build.mjs` and open `<code>/index.html` in your browser.

Native speakers are very welcome to improve the texts. 💗

## License

Website: Apache License 2.0 (see `LICENSE`). The VistaLocal app itself is GNU GPL v3.0.
