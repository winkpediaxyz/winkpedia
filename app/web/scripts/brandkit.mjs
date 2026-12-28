// Shared winkpedia brand render helpers. Ink fields: paper, night, accent.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = join(ROOT, "public/brand");
export const FONT = join(ROOT, "src/fonts");
export const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

export const C = {
  paper: "#FFFFFF",
  soft: "#F2ECFF",
  light: "#F2ECFF",
  ink: "#000000",
  mute: "#3A3A40",
  accent: "#7132F5",
  hair: "#E4DCF5",
  night: "#000000",
};

export const EYE_PATHS = {
  lid: "M4.5 18 C 13.5 5.2, 42.5 5.2, 51.5 18 C 42.5 30.8, 13.5 30.8, 4.5 18 Z",
  brow: "M12 9.2 C 22 3.4, 36 3.6, 45.5 10.2",
};

export function eye(size, stroke = C.accent, cut = C.paper) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 36" width="${size}" height="${Math.round(size * 0.64)}" aria-hidden="true">
  <path d="${EYE_PATHS.lid}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="${EYE_PATHS.brow}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="28" cy="18" r="8.2" fill="none" stroke="${stroke}" stroke-width="3"/>
  <circle cx="28" cy="18" r="4.4" fill="${stroke}"/>
  <circle cx="30.2" cy="15.8" r="1.6" fill="${cut}"/>
</svg>`;
}

export function markSvg({ stroke, cut, field = null, radius = 0 } = {}) {
  const bg = field
    ? `<rect width="56" height="36" rx="${radius}" fill="${field}"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 36" aria-hidden="true">
  ${bg ? `${bg}\n  ` : ""}<path d="${EYE_PATHS.lid}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="${EYE_PATHS.brow}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="28" cy="18" r="8.2" fill="none" stroke="${stroke}" stroke-width="3"/>
  <circle cx="28" cy="18" r="4.4" fill="${stroke}"/>
  <circle cx="30.2" cy="15.8" r="1.6" fill="${cut}"/>
</svg>
`;
}

function fontFace(weight, file) {
  const b64 = readFileSync(join(FONT, file)).toString("base64");
  return `@font-face{font-family:Satoshi;src:url("data:font/woff2;base64,${b64}") format("woff2");font-weight:${weight}}`;
}

export function lockupSvg({ field, stroke, cut, word, quiet }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 96" role="img" aria-label="winkpedia">
  <style>
    ${fontFace(700, "Satoshi-Bold.woff2")}
    ${fontFace(500, "Satoshi-Medium.woff2")}
  </style>
  <rect width="420" height="96" fill="${field}"/>
  <g transform="translate(18 22) scale(1.45)">
    <path d="${EYE_PATHS.lid}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="${EYE_PATHS.brow}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="28" cy="18" r="8.2" fill="none" stroke="${stroke}" stroke-width="3"/>
    <circle cx="28" cy="18" r="4.4" fill="${stroke}"/>
    <circle cx="30.2" cy="15.8" r="1.6" fill="${cut}"/>
  </g>
  <text x="118" y="58" fill="${word}" font-family="Satoshi, sans-serif" font-size="36" font-weight="700" letter-spacing="-1.4">winkpedia</text>
  <text x="118" y="80" fill="${quiet}" font-family="Satoshi, sans-serif" font-size="13" font-weight="500">the builder record on ink</text>
</svg>
`;
}

export const FONTS = `
@font-face{font-family:Satoshi;src:url("file://${FONT}/Satoshi-Regular.woff2") format("woff2");font-weight:400}
@font-face{font-family:Satoshi;src:url("file://${FONT}/Satoshi-Medium.woff2") format("woff2");font-weight:500}
@font-face{font-family:Satoshi;src:url("file://${FONT}/Satoshi-Bold.woff2") format("woff2");font-weight:700}
`;

export const BASE = `*{margin:0;box-sizing:border-box}html,body{width:100%;height:100%;overflow:hidden}
body{font-family:Satoshi,sans-serif;-webkit-font-smoothing:antialiased}
.wm{font-weight:700;letter-spacing:-.04em}
h1{font-weight:500;letter-spacing:-.045em;line-height:.94}
.sub{font-weight:500;line-height:1.35}`;

export function lockupHtml({ size, stroke, cut, word }) {
  return `<div style="display:flex;align-items:center;gap:${Math.round(size * 0.28)}px">${eye(size, stroke, cut)}<span class="wm" style="font-size:${Math.round(size * 0.62)}px;color:${word}">winkpedia</span></div>`;
}

export function htmlDoc(body, extra = "") {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}${BASE}${extra}</style></head>${body}</html>`;
}

export function renderPng({ name, w, h, body, extra = "", outDir = OUT, render }) {
  mkdirSync(outDir, { recursive: true });
  const tmp = join(tmpdir(), "winkpedia-brand");
  mkdirSync(tmp, { recursive: true });
  const html = join(tmp, `${name}.html`);
  const rw = render || w;
  const rh = render || h;
  writeFileSync(html, htmlDoc(body, extra));
  const out = join(outDir, name);
  const shot = render ? join(tmp, `${name}.png`) : out;
  rmSync(out, { force: true });
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${rw},${rh}`,
      "--virtual-time-budget=4000",
      `--screenshot=${shot}`,
      `file://${html}`,
    ],
    { stdio: "ignore" },
  );
  if (render) execFileSync("sips", ["-z", String(h), String(w), shot, "--out", out], { stdio: "ignore" });
  const kb = statSync(out).size / 1024;
  if (!kb) throw new Error(`empty render: ${name}`);
  console.log(`${name.padEnd(36)} ${w}x${h}  ${kb.toFixed(0)} KB`);
  return out;
}

export function writeJpg(pngPath, jpgPath = pngPath.replace(/\.png$/i, ".jpg")) {
  execFileSync(
    "python3",
    [
      "-c",
      "from PIL import Image; import sys; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=90, optimize=True)",
      pngPath,
      jpgPath,
    ],
    { stdio: "ignore" },
  );
  const kb = statSync(jpgPath).size / 1024;
  if (!kb) throw new Error(`empty jpg: ${jpgPath}`);
  console.log(`${jpgPath.split("/").slice(-2).join("/").padEnd(36)} jpg  ${kb.toFixed(0)} KB`);
  return jpgPath;
}

export function writeText(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text.endsWith("\n") ? text : `${text}\n`);
}
