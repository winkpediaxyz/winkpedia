// Social update cards. Reads live APIs, then writes 1600x900 banners.
// Usage: node scripts/updatebanner.mjs
import { join } from "node:path";
import { C, OUT, eye, lockupHtml, renderPng, writeJpg } from "./brandkit.mjs";

const API = process.env.API_INTERNAL ?? "http://127.0.0.1:8787";

async function read(path) {
  try {
    const res = await fetch(`${API}${path}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function figure(value) {
  return value === undefined || value === null || value === "" ? "unread" : String(value);
}

const catalog = await read("/api/catalog");
const chain = await read("/api/chain/status");
const hookit = await read("/api/hookit/status");
const protocols = await read("/api/catalog/protocols");

const projects = catalog?.ok ? figure(catalog.protocols) : "unread";
const coins = catalog?.ok ? figure(catalog.launches) : "unread";
const ships = catalog?.ok ? figure(catalog.ships) : "unread";
const listed = catalog?.ok ? figure(catalog.listed) : "unread";
const inkLive = chain?.ok ? (chain.verified ? "live" : "mismatch") : "unread";
const block = chain?.ok ? figure(chain.blockNumber) : "unread";
const factoryLive = hookit?.contracts?.factory?.live ? "live" : "unread";
const latest = Array.isArray(catalog?.latestShips) ? catalog.latestShips.slice(0, 3) : [];
const protocolRows = Array.isArray(protocols?.protocols) ? protocols.protocols : [];
const dexSlugs = ["nado", "uniswap", "aero"];
const dexStats = dexSlugs.map((slug) => {
  const row = protocolRows.find((item) => item.slug === slug);
  if (!row) return [slug, "unread"];
  const live = row.contractsLive;
  const total = row.contractsTotal;
  if (live === undefined || total === undefined) return [slug, "unread"];
  return [slug, `${live} of ${total} live`];
});

function tile(value, label, { fill, valueColor, labelColor, border }) {
  return `<article style="background:${fill};border:1px solid ${border};border-radius:16px;padding:22px 20px;min-height:118px">
    <div style="font-weight:500;color:${valueColor};font-size:28px;letter-spacing:-.03em">${value}</div>
    <div style="color:${labelColor};font-size:16px;margin-top:6px">${label}</div>
  </article>`;
}

function splitCard({ kicker, title, sub, stats, left = C.night, right = C.paper }) {
  return `<body style="position:relative;background:${right}">
    <div style="position:absolute;left:0;top:0;bottom:0;width:560px;background:${left}"></div>
    <div style="position:absolute;left:0;bottom:0;width:560px;height:140px;background:${C.accent}"></div>
    <div style="position:absolute;left:56px;top:56px">${lockupHtml({ size: 36, stroke: C.paper, cut: left, word: C.paper })}</div>
    <div style="position:absolute;left:72px;top:280px">${eye(180, C.paper, left)}</div>
    <div style="position:absolute;left:56px;bottom:48px;color:${C.paper};font-size:22px;font-weight:500">winkpedia.xyz</div>
    <div style="position:absolute;left:620px;right:64px;top:72px">
      <div class="sub" style="font-size:18px;color:${C.accent}">${kicker}</div>
      <h1 style="font-size:64px;margin-top:16px;color:${C.ink}">${title}</h1>
      <p class="sub" style="font-size:24px;margin-top:18px;color:${C.mute};max-width:860px">${sub}</p>
    </div>
    <div style="position:absolute;left:620px;right:64px;bottom:64px;display:grid;grid-template-columns:repeat(2,1fr);gap:16px">
      ${stats.map(([label, value]) => tile(value, label, { fill: C.soft, valueColor: C.accent, labelColor: C.mute, border: C.hair })).join("")}
    </div>
  </body>`;
}

function accentCard({ kicker, title, sub, stats }) {
  return `<body style="position:relative;background:${C.accent}">
    <div style="position:absolute;left:0;right:0;bottom:0;height:280px;background:${C.night}"></div>
    <div style="position:absolute;left:72px;top:56px">${lockupHtml({ size: 36, stroke: C.paper, cut: C.accent, word: C.paper })}</div>
    <div style="position:absolute;right:72px;top:48px">${eye(120, C.paper, C.accent)}</div>
    <div style="position:absolute;left:72px;top:160px;right:72px">
      <div class="sub" style="font-size:18px;color:${C.light}">${kicker}</div>
      <h1 style="font-size:72px;margin-top:16px;color:${C.paper}">${title}</h1>
      <p class="sub" style="font-size:26px;margin-top:18px;color:${C.light};max-width:1200px">${sub}</p>
    </div>
    <div style="position:absolute;left:72px;right:72px;bottom:56px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px">
      ${stats.map(([label, value]) => tile(value, label, { fill: C.night, valueColor: C.paper, labelColor: C.light, border: C.night })).join("")}
    </div>
  </body>`;
}

function nightCard({ kicker, title, sub, stats }) {
  return `<body style="position:relative;background:${C.night}">
    <div style="position:absolute;left:0;top:0;bottom:0;width:18px;background:${C.accent}"></div>
    <div style="position:absolute;right:0;top:0;width:280px;height:280px;background:${C.accent}"></div>
    <div style="position:absolute;left:72px;top:56px">${lockupHtml({ size: 36, stroke: C.paper, cut: C.night, word: C.paper })}</div>
    <div style="position:absolute;right:78px;top:78px">${eye(120, C.paper, C.accent)}</div>
    <div style="position:absolute;left:72px;top:160px;right:72px">
      <div class="sub" style="font-size:18px;color:${C.light}">${kicker}</div>
      <h1 style="font-size:72px;margin-top:16px;color:${C.paper}">${title}</h1>
      <p class="sub" style="font-size:26px;margin-top:18px;color:${C.light};max-width:1200px">${sub}</p>
    </div>
    <div style="position:absolute;left:72px;right:72px;bottom:64px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px">
      ${stats.map(([label, value]) => tile(value, label, { fill: C.accent, valueColor: C.paper, labelColor: C.light, border: C.accent })).join("")}
    </div>
  </body>`;
}

function paperNightCard({ kicker, title, sub, stats }) {
  return `<body style="position:relative;background:${C.paper}">
    <div style="position:absolute;left:0;right:0;top:0;height:18px;background:${C.accent}"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:280px;background:${C.night}"></div>
    <div style="position:absolute;left:72px;top:56px">${lockupHtml({ size: 36, stroke: C.accent, cut: C.paper, word: C.accent })}</div>
    <div style="position:absolute;left:72px;top:210px;right:72px">
      <div class="sub" style="font-size:18px;color:${C.accent}">${kicker}</div>
      <h1 style="font-size:84px;margin-top:16px;color:${C.ink}">${title}</h1>
      <p class="sub" style="font-size:26px;margin-top:18px;color:${C.mute};max-width:1200px">${sub}</p>
    </div>
    <div style="position:absolute;left:72px;right:72px;bottom:56px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px">
      ${stats.map(([label, value]) => tile(value, label, { fill: C.night, valueColor: C.paper, labelColor: C.light, border: C.night })).join("")}
    </div>
  </body>`;
}

function paperAccentCard({ kicker, title, sub, stats }) {
  return `<body style="position:relative;background:${C.paper}">
    <div style="position:absolute;right:0;top:0;bottom:0;width:420px;background:${C.accent}"></div>
    <div style="position:absolute;left:72px;top:56px">${lockupHtml({ size: 36, stroke: C.accent, cut: C.paper, word: C.accent })}</div>
    <div style="position:absolute;left:72px;top:160px;width:1040px">
      <div class="sub" style="font-size:18px;color:${C.accent}">${kicker}</div>
      <h1 style="font-size:68px;margin-top:16px;color:${C.ink}">${title}</h1>
      <p class="sub" style="font-size:26px;margin-top:18px;color:${C.mute};max-width:980px">${sub}</p>
    </div>
    <div style="position:absolute;left:72px;bottom:64px;width:1040px;display:grid;grid-template-columns:repeat(2,1fr);gap:16px">
      ${stats.map(([label, value]) => tile(value, label, { fill: C.soft, valueColor: C.accent, labelColor: C.mute, border: C.hair })).join("")}
    </div>
    <div style="position:absolute;right:70px;top:50%;transform:translateY(-50%)">${eye(200, C.paper, C.accent)}</div>
  </body>`;
}

function liveCard() {
  return `<body style="position:relative;background:${C.night}">
    <div style="position:absolute;left:0;top:0;bottom:0;width:620px;background:${C.accent}"></div>
    <div style="position:absolute;left:64px;top:56px">${lockupHtml({ size: 36, stroke: C.paper, cut: C.accent, word: C.paper })}</div>
    <div style="position:absolute;left:64px;top:220px;color:${C.light};font-size:20px;font-weight:500">live read</div>
    <h1 style="position:absolute;left:64px;top:260px;font-size:92px;color:${C.paper}">ink <span style="color:${C.light}">${inkLive}</span></h1>
    <p class="sub" style="position:absolute;left:64px;top:390px;width:480px;font-size:24px;color:${C.light}">public rpc read. a failed read stays unread.</p>
    <div style="position:absolute;left:64px;bottom:64px">${eye(140, C.paper, C.accent)}</div>
    <div style="position:absolute;left:680px;right:64px;top:80px;display:grid;grid-template-columns:1fr;gap:18px">
      ${[
        ["ink", inkLive],
        ["block", block],
        ["projects", projects],
        ["coins", coins],
      ]
        .map(
          ([label, value]) => `<article style="border-bottom:1px solid ${C.accent};padding:18px 0">
            <div style="font-size:42px;font-weight:500;color:${C.paper};letter-spacing:-.03em">${value}</div>
            <div style="margin-top:6px;font-size:18px;color:${C.light}">${label}</div>
          </article>`,
        )
        .join("")}
    </div>
  </body>`;
}

function releasesCard() {
  const rows = latest.length
    ? latest
        .map(
          (ship) => `<article style="display:grid;grid-template-columns:180px 1fr;gap:18px;padding:22px 0;border-bottom:1px solid ${C.hair}">
            <div style="color:${C.accent};font-size:22px;font-weight:500">${ship.protocol || ship.name || "project"}</div>
            <div>
              <div style="color:${C.ink};font-size:28px;font-weight:500;letter-spacing:-.03em">${ship.title || "unread"}</div>
              <div style="color:${C.mute};font-size:16px;margin-top:6px">public release</div>
            </div>
          </article>`,
        )
        .join("")
    : `<article style="padding:22px 0;color:${C.mute};font-size:24px">unread</article>`;
  return `<body style="position:relative;background:${C.paper}">
    <div style="position:absolute;left:0;top:0;bottom:0;width:520px;background:${C.night}"></div>
    <div style="position:absolute;left:0;bottom:0;width:520px;height:180px;background:${C.accent}"></div>
    <div style="position:absolute;left:56px;top:56px">${lockupHtml({ size: 36, stroke: C.paper, cut: C.night, word: C.paper })}</div>
    <div style="position:absolute;left:56px;top:220px;color:${C.light};font-size:20px;font-weight:500">releases</div>
    <h1 style="position:absolute;left:56px;top:260px;width:400px;font-size:64px;color:${C.paper}">public <span style="color:${C.light}">releases</span></h1>
    <div style="position:absolute;left:56px;bottom:78px;color:${C.paper};font-size:48px;font-weight:500">${ships}</div>
    <div style="position:absolute;left:56px;bottom:42px;color:${C.light};font-size:16px">read</div>
    <div style="position:absolute;left:580px;right:64px;top:72px">
      <p class="sub" style="font-size:24px;color:${C.mute}">only releases the catalog read from a public source.</p>
      <div style="margin-top:28px">${rows}</div>
    </div>
  </body>`;
}

const cards = {
  "lookup-1600x900.png": () =>
    splitCard({
      kicker: "ink builder record",
      title: `the builder record on <span style="color:${C.accent}">ink</span>`,
      sub: "open a project. the page reads the contracts, the public ships, and what is still unread.",
      stats: [
        ["search", "hookit, hkt, or 0x"],
        ["hookit", "already integrated"],
        ["lookup", "one ink contract"],
        ["ask", "cited answer"],
      ],
    }),
  "hookit-1600x900.png": () =>
    accentCard({
      kicker: "already integrated",
      title: `hookit on <span style="color:${C.light}">ink</span>`,
      sub: "coins stay coins. trading stays on hookit.",
      stats: [
        ["factory", factoryLive],
        ["$hkt", hookit?.hkt?.symbol ? String(hookit.hkt.symbol).toLowerCase() : "unread"],
        ["coins", coins],
        ["project", "hookit"],
      ],
    }),
  "catalog-1600x900.png": () =>
    paperNightCard({
      kicker: "catalog",
      title: `${projects} projects on <span style="color:${C.accent}">ink</span>`,
      sub: "a listing is not a catalog entry. a launch is not a project.",
      stats: [
        ["projects", projects],
        ["hookit coins", coins],
        ["listed apps", listed],
        ["releases", ships],
      ],
    }),
  "releases-1600x900.png": () => releasesCard(),
  "docs-1600x900.png": () =>
    paperAccentCard({
      kicker: "docs",
      title: `the record <span style="color:${C.accent}">handbook</span>`,
      sub: "start, product, reference, about.",
      stats: [
        ["job", "read a project"],
        ["hookit", "already integrated"],
        ["api", "no key"],
        ["token", "none"],
      ],
    }),
  "live-1600x900.png": () => liveCard(),
  "dex-1600x900.png": () =>
    nightCard({
      kicker: "catalogued exchanges",
      title: `dex projects on <span style="color:${C.light}">ink</span>`,
      sub: "nado, uniswap, and aero are catalogued. a listing is not a catalog entry.",
      stats: [...dexStats, ["catalogued", String(dexSlugs.filter((slug) => protocolRows.some((item) => item.slug === slug)).length || "unread")]],
    }),
};

for (const [name, page] of Object.entries(cards)) {
  const png = renderPng({ name, w: 1600, h: 900, body: page() });
  writeJpg(png);
}

console.log(`wrote update cards to ${OUT}`);
