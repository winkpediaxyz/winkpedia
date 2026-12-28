// winkpedia brand assets. Original mark. Paper, night, and accent fields.
// Usage: node scripts/brand.mjs → public/brand/*
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  C,
  OUT,
  ROOT,
  eye,
  lockupHtml,
  lockupSvg,
  markSvg,
  renderPng,
  writeJpg,
  writeText,
} from "./brandkit.mjs";

mkdirSync(OUT, { recursive: true });

writeText(join(OUT, "winkpedia-mark.svg"), markSvg({ stroke: C.accent, cut: C.paper }));
writeText(join(OUT, "winkpedia-mark-night.svg"), markSvg({ stroke: C.paper, cut: C.night }));
writeText(join(OUT, "winkpedia-mark-accent.svg"), markSvg({ stroke: C.paper, cut: C.accent }));
writeText(join(OUT, "winkpedia-mark-ink.svg"), markSvg({ stroke: C.ink, cut: C.paper }));
writeText(
  join(OUT, "winkpedia-lockup.svg"),
  lockupSvg({ field: C.paper, stroke: C.accent, cut: C.paper, word: C.accent, quiet: C.mute }),
);
writeText(
  join(OUT, "winkpedia-lockup-night.svg"),
  lockupSvg({ field: C.night, stroke: C.paper, cut: C.night, word: C.paper, quiet: C.light }),
);
writeText(
  join(OUT, "winkpedia-lockup-accent.svg"),
  lockupSvg({ field: C.accent, stroke: C.paper, cut: C.accent, word: C.paper, quiet: C.light }),
);
copyFileSync(join(ROOT, "src/app/icon.svg"), join(OUT, "winkpedia-icon.svg"));

const avatar = (s) => `<body style="display:grid;place-items:center;background:${C.accent}">
  <div style="width:${s * 0.78}px;height:${s * 0.78}px;border-radius:50%;background:${C.night};display:grid;place-items:center">${eye(s * 0.46, C.paper, C.night)}</div>
</body>`;

const logo = (s) => `<body style="position:relative;background:${C.night}">
  <div style="position:absolute;right:0;top:0;bottom:0;width:${s * 0.28}px;background:${C.accent}"></div>
  <div style="position:absolute;left:${s * 0.12}px;top:50%;transform:translateY(-50%)">${eye(s * 0.52, C.paper, C.night)}</div>
</body>`;

const siteIcon = (s) => `<body style="display:grid;place-items:center;background:${C.paper}">
  ${eye(s * 0.72, C.accent, C.paper)}
</body>`;

const header = (w, h) => `<body style="position:relative;background:${C.night}">
  <div style="position:absolute;left:0;top:0;bottom:0;width:${Math.round(w * 0.34)}px;background:${C.accent}"></div>
  <div style="position:absolute;left:${Math.round(w * 0.08)}px;top:50%;transform:translateY(-50%)">${eye(Math.round(h * 0.42), C.paper, C.accent)}</div>
  <div style="position:absolute;left:${Math.round(w * 0.4)}px;top:50%;transform:translateY(-50%);width:${Math.round(w * 0.52)}px">
    ${lockupHtml({ size: Math.round(h * 0.09), stroke: C.paper, cut: C.night, word: C.paper })}
    <h1 style="font-size:${Math.round(h * 0.118)}px;margin-top:${Math.round(h * 0.05)}px;color:${C.paper}">the builder record on <span style="color:${C.light}">ink</span></h1>
    <p class="sub" style="font-size:${Math.round(h * 0.038)}px;margin-top:${Math.round(h * 0.03)}px;color:${C.light}">open a project. read the evidence.</p>
    <p class="wm" style="font-size:${Math.round(h * 0.032)}px;margin-top:${Math.round(h * 0.035)}px;color:${C.paper}">winkpedia.xyz</p>
  </div>
</body>`;

const og = (w, h) => `<body style="position:relative;background:${C.paper}">
  <div style="position:absolute;left:0;top:0;bottom:0;width:${Math.round(w * 0.38)}px;background:${C.night}"></div>
  <div style="position:absolute;left:0;bottom:0;width:${Math.round(w * 0.38)}px;height:${Math.round(h * 0.18)}px;background:${C.accent}"></div>
  <div style="position:absolute;left:${Math.round(w * 0.06)}px;top:${Math.round(h * 0.12)}px">${lockupHtml({ size: Math.round(h * 0.07), stroke: C.paper, cut: C.night, word: C.paper })}</div>
  <div style="position:absolute;left:${Math.round(w * 0.08)}px;top:50%;transform:translateY(-42%)">${eye(Math.round(h * 0.28), C.paper, C.night)}</div>
  <div style="position:absolute;left:${Math.round(w * 0.44)}px;right:${Math.round(w * 0.06)}px;top:50%;transform:translateY(-50%)">
    <p class="sub" style="font-size:${Math.round(h * 0.032)}px;color:${C.accent}">ink builder record</p>
    <h1 style="font-size:${Math.round(h * 0.092)}px;margin-top:${Math.round(h * 0.03)}px;color:${C.ink}">the builder record<br>on <span style="color:${C.accent}">ink</span></h1>
    <p class="sub" style="font-size:${Math.round(h * 0.036)}px;margin-top:${Math.round(h * 0.035)}px;color:${C.mute}">open a project. read the evidence.</p>
    <p class="wm" style="font-size:${Math.round(h * 0.032)}px;margin-top:${Math.round(h * 0.04)}px;color:${C.accent}">winkpedia.xyz</p>
  </div>
</body>`;

const post = (s) => `<body style="position:relative;background:${C.paper}">
  <div style="position:absolute;left:0;right:0;top:0;height:${Math.round(s * 0.58)}px;background:${C.accent}"></div>
  <div style="position:absolute;left:${Math.round(s * 0.08)}px;top:${Math.round(s * 0.08)}px">${lockupHtml({ size: Math.round(s * 0.055), stroke: C.paper, cut: C.accent, word: C.paper })}</div>
  <div style="position:absolute;left:50%;top:${Math.round(s * 0.3)}px;transform:translate(-50%,-50%)">${eye(Math.round(s * 0.28), C.paper, C.accent)}</div>
  <div style="position:absolute;left:${Math.round(s * 0.08)}px;right:${Math.round(s * 0.08)}px;bottom:${Math.round(s * 0.1)}px">
    <h1 style="font-size:${Math.round(s * 0.068)}px;color:${C.ink}">the builder record on <span style="color:${C.accent}">ink</span></h1>
    <p class="sub" style="font-size:${Math.round(s * 0.026)}px;margin-top:${Math.round(s * 0.022)}px;color:${C.mute}">open a project. read the evidence.</p>
    <div class="wm" style="margin-top:${Math.round(s * 0.03)}px;font-size:${Math.round(s * 0.028)}px;color:${C.accent}">winkpedia.xyz</div>
  </div>
</body>`;

const markPlate = (s, field, stroke, cut) => `<body style="display:grid;place-items:center;background:${field}">
  ${eye(Math.round(s * 0.62), stroke, cut)}
</body>`;

const lockupPlate = (w, h, field, stroke, cut, word, quiet) => `<body style="display:flex;align-items:center;justify-content:center;background:${field}">
  <div style="display:flex;flex-direction:column;align-items:flex-start;gap:${Math.round(h * 0.08)}px">
    ${lockupHtml({ size: Math.round(h * 0.28), stroke, cut, word })}
    <p class="sub" style="font-size:${Math.round(h * 0.09)}px;color:${quiet};padding-left:${Math.round(h * 0.36)}px">the builder record on ink</p>
  </div>
</body>`;

const ASSETS = [
  ["x-avatar-400.png", 400, 400, avatar(400)],
  ["logo-1024.png", 1024, 1024, logo(1024)],
  ["apple-icon-180.png", 180, 180, siteIcon(360), 360],
  ["x-header-1500x500.png", 1500, 500, header(1500, 500)],
  ["og-1200x630.png", 1200, 630, og(1200, 630)],
  ["post-1080.png", 1080, 1080, post(1080)],
  ["winkpedia-mark-512.png", 512, 512, markPlate(512, C.paper, C.accent, C.paper)],
  ["winkpedia-mark-night-512.png", 512, 512, markPlate(512, C.night, C.paper, C.night)],
  ["winkpedia-mark-accent-512.png", 512, 512, markPlate(512, C.accent, C.paper, C.accent)],
  ["winkpedia-lockup-840x192.png", 840, 192, lockupPlate(840, 192, C.paper, C.accent, C.paper, C.accent, C.mute)],
  ["winkpedia-lockup-night-840x192.png", 840, 192, lockupPlate(840, 192, C.night, C.paper, C.night, C.paper, C.light)],
  ["winkpedia-lockup-accent-840x192.png", 840, 192, lockupPlate(840, 192, C.accent, C.paper, C.accent, C.paper, C.light)],
];

const JPG = new Set([
  "x-avatar-400.png",
  "logo-1024.png",
  "x-header-1500x500.png",
  "og-1200x630.png",
  "post-1080.png",
  "winkpedia-mark-512.png",
  "winkpedia-mark-night-512.png",
  "winkpedia-mark-accent-512.png",
  "winkpedia-lockup-840x192.png",
  "winkpedia-lockup-night-840x192.png",
  "winkpedia-lockup-accent-840x192.png",
]);

for (const [name, w, h, body, render] of ASSETS) {
  const png = renderPng({ name, w, h, body, render });
  if (JPG.has(name)) writeJpg(png);
}

const faviconSrc = join(tmpdir(), "favicon-512.png");
renderPng({ name: "favicon-512.png", w: 512, h: 512, body: siteIcon(512), outDir: tmpdir() });
const faviconBrand = join(OUT, "favicon.ico");
const faviconApp = join(ROOT, "src/app/favicon.ico");
const appleApp = join(ROOT, "src/app/apple-icon.png");
execFileSync(
  "python3",
  [
    "-c",
    "from PIL import Image; import sys; im=Image.open(sys.argv[1]).convert('RGBA'); im.save(sys.argv[2], sizes=[(16,16),(32,32),(48,48)])",
    faviconSrc,
    faviconBrand,
  ],
  { stdio: "inherit" },
);
copyFileSync(faviconBrand, faviconApp);
const appleBrand = join(OUT, "apple-icon-180.png");
copyFileSync(appleBrand, appleApp);
for (const file of [faviconBrand, faviconApp, appleApp]) {
  const kb = statSync(file).size / 1024;
  if (!kb) throw new Error(`empty render: ${file}`);
  console.log(`${file.replace(ROOT + "/", "").padEnd(36)}  ${kb.toFixed(0)} KB`);
}
