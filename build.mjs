// Genera la web estática en todos los idiomas: `node build.mjs`.
// - index.html (inglés) en la raíz y una carpeta por idioma (es/, pt-br/, …).
// - sitemap.xml con las versiones de cada idioma.
// Sin dependencias: solo Node 18+.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const BASE = "https://inversoribex.github.io/web-analisisLocal/";
const GITHUB = "https://github.com/InversorIbex/analisislocal";
const DESCARGA = `${GITHUB}/releases/latest`;

/** code: archivo en i18n/ y carpeta · hreflang · nombre nativo · texto de la sugerencia. */
const IDIOMAS = [
  { code: "en", hreflang: "en", nombre: "English", sugerencia: "View in English" },
  { code: "es", hreflang: "es", nombre: "Español", sugerencia: "Ver en español" },
  { code: "pt-br", hreflang: "pt-BR", nombre: "Português (BR)", sugerencia: "Ver em português" },
  { code: "tr", hreflang: "tr", nombre: "Türkçe", sugerencia: "Türkçe görüntüle" },
  { code: "de", hreflang: "de", nombre: "Deutsch", sugerencia: "Auf Deutsch ansehen" },
  { code: "fr", hreflang: "fr", nombre: "Français", sugerencia: "Voir en français" },
  { code: "it", hreflang: "it", nombre: "Italiano", sugerencia: "Vedi in italiano" },
  { code: "ja", hreflang: "ja", nombre: "日本語", sugerencia: "日本語で見る" },
  { code: "ko", hreflang: "ko", nombre: "한국어", sugerencia: "한국어로 보기" },
  { code: "zh", hreflang: "zh-Hans", nombre: "简体中文", sugerencia: "查看中文版" },
  { code: "id", hreflang: "id", nombre: "Bahasa Indonesia", sugerencia: "Lihat dalam Bahasa Indonesia" },
  { code: "vi", hreflang: "vi", nombre: "Tiếng Việt", sugerencia: "Xem bằng tiếng Việt" },
  { code: "hi", hreflang: "hi", nombre: "हिन्दी", sugerencia: "हिन्दी में देखें" },
];

const OG = { en: "en_US", es: "es_ES", "pt-br": "pt_BR", tr: "tr_TR", de: "de_DE", fr: "fr_FR", it: "it_IT", ja: "ja_JP", ko: "ko_KR", zh: "zh_CN", id: "id_ID", vi: "vi_VN", hi: "hi_IN" };
const VERSION = "0.5.0";
const ruta = (code) => (code === "en" ? "" : `${code}/`);
const escapar = (texto) =>
  String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Gráfico de velas pastel en SVG (siempre el mismo: semilla fija). */
function grafico() {
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const ancho = 560;
  const alto = 300;
  const n = 34;
  const paso = ancho / (n + 2);
  let precio = 120;
  const velas = [];
  for (let i = 0; i < n; i++) {
    const abre = precio;
    precio += (azar() - 0.4) * 9;
    const cierra = precio;
    velas.push({ abre, cierra, max: Math.max(abre, cierra) + azar() * 5, min: Math.min(abre, cierra) - azar() * 5 });
  }
  const todos = velas.flatMap((v) => [v.max, v.min]);
  const lo = Math.min(...todos) - 6;
  const hi = Math.max(...todos) + 6;
  const zonaPrecio = 210;
  const y = (v) => 14 + ((hi - v) / (hi - lo)) * (zonaPrecio - 20);
  const partes = [];
  // Fondo de rejilla
  for (let i = 1; i < 5; i++) partes.push(`<line x1="0" x2="${ancho}" y1="${(i * zonaPrecio) / 5}" y2="${(i * zonaPrecio) / 5}" stroke="#f3e6ff" stroke-width="2"/>`);
  // Zona de Fibonacci
  partes.push(`<rect x="${paso * 18}" y="${y(hi - 12)}" width="${paso * 16}" height="${y(lo + 30) - y(hi - 12)}" fill="#fff3c4" opacity="0.7" rx="10"/>`);
  // Media móvil
  let suma = 0;
  const media = velas.map((v, i) => {
    suma += v.cierra;
    if (i >= 6) suma -= velas[i - 6].cierra;
    return suma / Math.min(i + 1, 6);
  });
  partes.push(`<path d="${media.map((m, i) => `${i ? "L" : "M"}${(i + 1.5) * paso},${y(m)}`).join(" ")}" stroke="#b9a6ff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  velas.forEach((v, i) => {
    const x = (i + 1.5) * paso;
    const sube = v.cierra >= v.abre;
    const color = sube ? "#5fd6a0" : "#ff8fb8";
    partes.push(`<line x1="${x}" x2="${x}" y1="${y(v.max)}" y2="${y(v.min)}" stroke="#3b3355" stroke-width="2.5" stroke-linecap="round"/>`);
    const arriba = y(Math.max(v.abre, v.cierra));
    const altoVela = Math.max(4, Math.abs(y(v.abre) - y(v.cierra)));
    partes.push(`<rect x="${x - paso * 0.32}" y="${arriba}" width="${paso * 0.64}" height="${altoVela}" rx="4" fill="${color}" stroke="#3b3355" stroke-width="2.5"/>`);
  });
  // Línea de tendencia dibujada a mano
  const a = velas[3];
  const b = velas[20];
  partes.push(`<line x1="${4.5 * paso}" y1="${y(a.min) + 6}" x2="${ancho - 10}" y2="${y(b.min) + 6 - (y(a.min) - y(b.min)) * 0.75}" stroke="#ff6fa5" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>`);
  // Panel de RSI
  partes.push(`<rect x="0" y="${zonaPrecio + 6}" width="${ancho}" height="${alto - zonaPrecio - 6}" fill="#f7f3ff"/>`);
  partes.push(`<line x1="0" x2="${ancho}" y1="${zonaPrecio + 6}" y2="${zonaPrecio + 6}" stroke="#3b3355" stroke-width="3"/>`);
  const rsi = velas.map((v, i) => 50 + Math.sin(i / 3) * 22 + (v.cierra - v.abre) * 1.2);
  const yr = (v) => zonaPrecio + 14 + ((100 - v) / 100) * (alto - zonaPrecio - 26);
  partes.push(`<rect x="0" y="${yr(70)}" width="${ancho}" height="${yr(30) - yr(70)}" fill="#e6ddff" opacity="0.6"/>`);
  partes.push(`<path d="${rsi.map((r, i) => `${i ? "L" : "M"}${(i + 1.5) * paso},${yr(Math.max(5, Math.min(95, r)))}`).join(" ")}" stroke="#7a5cff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  // Corazones y destellos
  partes.push(`<path transform="translate(${ancho - 70},28) scale(1.3)" d="M10 4 c3-5 10-2 7 3 l-7 7 l-7-7 c-3-5 4-8 7-3z" fill="#ff8fb8" stroke="#3b3355" stroke-width="2"/>`);
  partes.push(`<path transform="translate(${paso * 9},18)" d="M8 0 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5-5.5 -5.5-2.5 5.5-2.5z" fill="#ffd36e" stroke="#3b3355" stroke-width="1.5"/>`);
  return `<svg viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="Chart" style="display:block;width:100%;height:auto;background:#fff">${partes.join("")}</svg>`;
}

const plantilla = readFileSync(join(aqui, "template.html"), "utf8");
const svg = grafico();
const sugerencias = JSON.stringify(Object.fromEntries(IDIOMAS.map((i) => [i.code, i.sugerencia])));
const alternates = [
  ...IDIOMAS.map((i) => `  <link rel="alternate" hreflang="${i.hreflang}" href="${BASE}${ruta(i.code)}">`),
  `  <link rel="alternate" hreflang="x-default" href="${BASE}">`,
].join("\n");

const ingles = JSON.parse(readFileSync(join(aqui, "i18n", "en.json"), "utf8"));
for (const idioma of IDIOMAS) {
  const textos = { ...ingles, ...JSON.parse(readFileSync(join(aqui, "i18n", `${idioma.code}.json`), "utf8")) };
  const faltan = Object.keys(ingles).filter((k) => !(k in textos) || textos[k] === "");
  if (faltan.length) console.warn(`⚠ ${idioma.code}: faltan ${faltan.join(", ")}`);
  const raiz = idioma.code === "en" ? "" : "../";
  const url = `${BASE}${ruta(idioma.code)}`;
  const enlaces = IDIOMAS.map(
    (i) =>
      `          <li><a href="${raiz}${ruta(i.code) || "./"}" hreflang="${i.hreflang}" lang="${i.hreflang}"${i.code === idioma.code ? ' aria-current="page"' : ""}>${escapar(i.nombre)}</a></li>`,
  ).join("\n");
  const preguntas = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
    "@type": "Question",
    name: textos[`q${n}.q`],
    acceptedAnswer: { "@type": "Answer", text: textos[`q${n}.a`] },
  }));
  const jsonld = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${BASE}#web`,
        name: "VistaLocal",
        url,
        inLanguage: idioma.hreflang,
        description: textos["seo.description"],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${BASE}#app`,
        name: "VistaLocal",
        applicationCategory: "FinanceApplication",
        applicationSubCategory: "Technical analysis / stock charting",
        operatingSystem: "Windows 10, Windows 11, macOS, Linux",
        softwareVersion: VERSION,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        isAccessibleForFree: true,
        license: "https://www.gnu.org/licenses/gpl-3.0.html",
        url,
        downloadUrl: DESCARGA,
        installUrl: DESCARGA,
        screenshot: `${BASE}assets/og.png`,
        image: `${BASE}assets/og.png`,
        description: textos["seo.description"],
        keywords: textos["seo.keywords"],
        featureList: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => textos[`f${n}.t`]),
        inLanguage: IDIOMAS.map((i) => i.hreflang),
        author: { "@type": "Organization", name: "InversorIbex", url: "https://github.com/InversorIbex" },
        codeRepository: GITHUB,
      },
      { "@type": "FAQPage", mainEntity: preguntas },
    ],
  }).replace(/</g, "\\u003c");
  const valores = {
    htmlLang: idioma.hreflang,
    lang: idioma.code,
    langName: idioma.nombre,
    langPath: ruta(idioma.code),
    root: raiz,
    base: BASE,
    url,
    github: GITHUB,
    download: DESCARGA,
  };
  const html = plantilla.replace(/\{\{([\w.]+)\}\}/g, (_, clave) => {
    if (clave === "alternates") return alternates;
    if (clave === "langLinks") return enlaces;
    if (clave === "grafico") return svg;
    if (clave === "jsonld") return jsonld;
    if (clave === "ogLocale") return OG[idioma.code];
    if (clave === "ogAlternates")
      return IDIOMAS.filter((i) => i.code !== idioma.code)
        .map((i) => `  <meta property="og:locale:alternate" content="${OG[i.code]}">`)
        .join("\n");
    if (clave === "suggestions") return sugerencias.replace(/</g, "\\u003c");
    if (clave in valores) return escapar(valores[clave]);
    if (clave in textos) return escapar(textos[clave]);
    throw new Error(`Clave sin texto: ${clave}`);
  });
  const destino = join(aqui, ruta(idioma.code), "index.html");
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, html);
}

// Página 404: lleva a la portada en el idioma del navegador.
writeFileSync(
  join(aqui, "404.html"),
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>404 · VistaLocal</title><link rel="icon" href="/web-analisisLocal/assets/candy.svg"><link rel="stylesheet" href="/web-analisisLocal/assets/style.css"></head><body><main class="bloque final"><div class="contenedor"><div class="tarjeta"><img src="/web-analisisLocal/assets/candy.svg" alt="" width="110" height="135"><h2>404</h2><p>Oops! Candy can't find this page.</p><div class="acciones"><a class="boton principal" href="/web-analisisLocal/">🏠 VistaLocal</a></div></div></div></main></body></html>\n`,
);

const hoy = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${IDIOMAS.map(
  (i) => `  <url>
    <loc>${BASE}${ruta(i.code)}</loc>
    <lastmod>${hoy}</lastmod>
${IDIOMAS.map((o) => `    <xhtml:link rel="alternate" hreflang="${o.hreflang}" href="${BASE}${ruta(o.code)}"/>`).join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE}"/>
  </url>`,
).join("\n")}
</urlset>
`;
writeFileSync(join(aqui, "sitemap.xml"), sitemap);
writeFileSync(join(aqui, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`✓ ${IDIOMAS.length} idiomas generados`);
