import { createServer } from "node:http";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { runPipeline } from "./agents/orchestrator.js";
import { chainId, blockNumber } from "./rpc.js";
import { listHookitCoins, readHookitCoin, readHookitStatus } from "./hookit.js";
import { catalogOverview, listCollisions, listListed, listProtocols, listShips, readOwners, readProtocol, scanAddress, searchCatalog } from "./catalog.js";
import { readRecord, rejectForeignChain } from "./record.js";
import { submitClaim } from "./claims.js";
import { handleRpc } from "./mcp.js";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const KB_DIR = process.env.KB_DIR || join(ROOT, "data", "kb");
const PAGES_DIR = process.env.PAGES_DIR || join(ROOT, "data", "pages");
const RPC_URL = process.env.INK_RPC || "https://rpc-gel.inkonchain.com";
const EXPECTED_CHAIN_ID = BigInt(process.env.INK_CHAIN_ID || "57073");
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const RATE_LIMIT = Number(process.env.RATE_LIMIT || 120);
const hits = new Map();

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-session-id",
};

const clientIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) return forwarded.split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
};

const limited = (req) => {
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((at) => now - at < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
};

const json = (req, res, code, obj) => {
  if (res.headersSent) { res.end(); return; }
  res.writeHead(code, { "content-type": "application/json", ...corsHeaders });
  try { res.end(JSON.stringify(obj)); } catch { res.end(JSON.stringify({ ok: false, error: "serialize gagal" })); }
};
const readBody = (req) => new Promise((resolve, reject) => {
  let b = "";
  let failed = false;
  req.on("data", (c) => {
    if (failed) return;
    b += c;
    if (b.length > 1e5) {
      failed = true;
      reject(Object.assign(new Error("body too large"), { code: "BODY_TOO_LARGE" }));
    }
  });
  req.on("end", () => {
    if (failed) return;
    try { resolve(b ? JSON.parse(b) : {}); } catch { reject(Object.assign(new Error("JSON invalid"), { code: "BAD_INPUT" })); }
  });
  req.on("error", reject);
});

export function makeServer() {
  return createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    try {
      if (req.method === "OPTIONS") return json(req, res, 204, {});
      const writeLimited = req.method === "POST" && (url.pathname === "/mcp" || url.pathname === "/api/query" || url.pathname === "/api/catalog/claims");
      if (writeLimited && limited(req)) {
        return json(req, res, 429, { ok: false, error: "rate limit. try again in a minute." });
      }
      if (url.pathname === "/health") return json(req, res, 200, { ok: true, service: "winkpedia-server", ts: Date.now() });
      if (url.pathname === "/mcp" && req.method === "GET") {
        return json(req, res, 200, { ok: true, transport: "http", path: "/mcp", note: "post json-rpc. public reads need no key." });
      }
      if (url.pathname === "/mcp" && req.method === "POST") {
        const body = await readBody(req);
        if (Array.isArray(body)) {
          const out = [];
          for (const item of body) {
            const reply = await handleRpc(item);
            if (reply) out.push(reply);
          }
          return json(req, res, 200, out);
        }
        const reply = await handleRpc(body);
        if (!reply) {
          res.writeHead(204, corsHeaders);
          res.end();
          return;
        }
        return json(req, res, 200, reply);
      }
      if (url.pathname === "/api/chain/status") {
        const [id, bn] = await Promise.all([chainId(RPC_URL).catch(() => null), blockNumber(RPC_URL).catch(() => null)]);
        if (id === null || bn === null) return json(req, res, 200, { ok: false, verified: false, error: "rpc did not answer" });
        return json(req, res, 200, { ok: true, verified: id === EXPECTED_CHAIN_ID, chainId: id.toString(), blockNumber: bn.toString() });
      }
      if (url.pathname === "/api/hookit/status" && req.method === "GET") {
        const status = await readHookitStatus({ rpcUrl: RPC_URL, expectedChainId: EXPECTED_CHAIN_ID });
        return json(req, res, 200, status);
      }
      if (url.pathname === "/api/hookit/coins" && req.method === "GET") {
        try {
          const list = await listHookitCoins({ q: url.searchParams.get("q") || "", limit: url.searchParams.get("limit") || 40 });
          return json(req, res, 200, list);
        } catch (e) {
          return json(req, res, 200, { ok: false, verified: false, coins: [], error: e.message });
        }
      }
      const coinMatch = url.pathname.match(/^\/api\/hookit\/coins\/(0x[a-fA-F0-9]{40})$/);
      if (coinMatch && req.method === "GET") {
        const coin = await readHookitCoin({ rpcUrl: RPC_URL, address: coinMatch[1] });
        return json(req, res, coin.ok ? 200 : 404, coin);
      }
      if (url.pathname === "/api/catalog" && req.method === "GET") {
        return json(req, res, 200, await catalogOverview({ rpcUrl: RPC_URL }));
      }
      if (url.pathname === "/api/catalog/protocols" && req.method === "GET") {
        return json(req, res, 200, await listProtocols({ rpcUrl: RPC_URL }));
      }
      const protocolMatch = url.pathname.match(/^\/api\/catalog\/protocols\/([a-z0-9-]+)$/);
      if (protocolMatch && req.method === "GET") {
        const read = await readProtocol(protocolMatch[1], { rpcUrl: RPC_URL });
        return json(req, res, read.ok ? 200 : 404, read);
      }
      if (url.pathname === "/api/catalog/ships" && req.method === "GET") {
        return json(req, res, 200, await listShips({ rpcUrl: RPC_URL, limit: url.searchParams.get("limit") || 20 }));
      }
      if (url.pathname === "/api/catalog/search" && req.method === "GET") {
        return json(req, res, 200, await searchCatalog({ q: url.searchParams.get("q") || "", rpcUrl: RPC_URL, limit: url.searchParams.get("limit") || 20 }));
      }
      if (url.pathname === "/api/catalog/listed" && req.method === "GET") {
        return json(req, res, 200, listListed());
      }
      if (url.pathname === "/api/catalog/collisions" && req.method === "GET") {
        return json(req, res, 200, await listCollisions({ q: url.searchParams.get("q") || "hookit", rpcUrl: RPC_URL, limit: url.searchParams.get("limit") || 8 }));
      }
      const scanMatch = url.pathname.match(/^\/api\/catalog\/scan\/(0x[a-fA-F0-9]{40})$/);
      if (scanMatch && req.method === "GET") {
        const scan = await scanAddress({ address: scanMatch[1], rpcUrl: RPC_URL });
        return json(req, res, scan.ok ? 200 : 400, scan);
      }
      const recordMatch = url.pathname.match(/^\/api\/catalog\/record\/(0x[a-fA-F0-9]{40})$/);
      if ((recordMatch || url.pathname === "/api/catalog/record") && req.method === "GET") {
        const address = recordMatch ? recordMatch[1] : url.searchParams.get("address") || "";
        const foreign = rejectForeignChain(url.searchParams.get("chain"));
        if (foreign) return json(req, res, 400, foreign);
        if (!/^0x[a-fA-F0-9]{40}$/.test(address)) return json(req, res, 400, { ok: false, error: "address invalid" });
        const record = await readRecord({ address, rpcUrl: RPC_URL, chain: url.searchParams.get("chain") });
        return json(req, res, record.ok ? 200 : 400, record);
      }
      const ownerMatch = url.pathname.match(/^\/api\/catalog\/owner\/(0x[a-fA-F0-9]{40})$/);
      if (ownerMatch && req.method === "GET") {
        const owners = await readOwners({ address: ownerMatch[1], rpcUrl: RPC_URL });
        return json(req, res, owners.ok ? 200 : 400, owners);
      }
      if (url.pathname === "/api/catalog/claims" && req.method === "POST") {
        const body = await readBody(req);
        const out = await submitClaim(body, { rpcUrl: RPC_URL });
        return json(req, res, out.ok ? 200 : 400, out);
      }
      if (url.pathname === "/api/pages" && req.method === "GET") {
        if (!existsSync(PAGES_DIR)) return json(req, res, 200, { ok: true, pages: [] });
        const pages = readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).map((f) => {
          try { const p = JSON.parse(readFileSync(join(PAGES_DIR, f), "utf8")); return { slug: p.slug, title: p.title, tag: p.tag, summary: p.summary, updatedAt: p.updatedAt }; }
          catch { return null; }
        }).filter(Boolean);
        return json(req, res, 200, { ok: true, pages });
      }
      const m = url.pathname.match(/^\/api\/pages\/([a-z0-9-]+)$/);
      if (m && req.method === "GET") {
        const f = join(PAGES_DIR, `${m[1]}.json`);
        if (!existsSync(f)) return json(req, res, 404, { ok: false, error: "page tidak ada" });
        try {
          return json(req, res, 200, { ok: true, page: JSON.parse(readFileSync(f, "utf8")) });
        } catch {
          return json(req, res, 500, { ok: false, error: "page unreadable" });
        }
      }
      if (url.pathname === "/api/query" && req.method === "POST") {
        const body = await readBody(req);
        const q = body.question;
        if (!q || !String(q).trim()) return json(req, res, 400, { ok: false, error: "question kosong — fail-closed", code: "BAD_INPUT" });
        const out = await runPipeline(String(q), { rpcUrl: RPC_URL, expectedChainId: EXPECTED_CHAIN_ID, kbDir: KB_DIR, offline: body.offline });
        return json(req, res, out.ok ? 200 : 502, out);
      }
      return json(req, res, 404, { ok: false, error: "route tidak ada" });
    } catch (e) {
      const code = e.code === "BODY_TOO_LARGE" ? 413 : e.code === "BAD_INPUT" ? 400 : 500;
      return json(req, res, code, { ok: false, error: e.message });
    }
  });
}

function listenHost(srv, host) {
  return new Promise((resolve, reject) => {
    const tryListen = (left) => {
      const onError = (err) => {
        srv.off("error", onError);
        if (err.code === "EADDRINUSE" && left > 0) {
          setTimeout(() => tryListen(left - 1), 100);
          return;
        }
        if (host === "::1") {
          console.error(`winkpedia-server skip ${host}: ${err.message}`);
          resolve(false);
          return;
        }
        reject(err);
      };
      srv.once("error", onError);
      srv.listen(PORT, host, () => {
        srv.off("error", onError);
        console.log(`winkpedia-server ${host}:${PORT} kb=${KB_DIR} rpc=${RPC_URL}`);
        resolve(true);
      });
    };
    tryListen(25);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const hosts = process.env.HOST
    ? [HOST]
    : process.env.RAILWAY_ENVIRONMENT || process.env.NODE_ENV === "production"
      ? ["0.0.0.0"]
      : ["127.0.0.1", "::1"];
  const servers = [];
  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    let left = servers.length;
    const done = () => {
      left -= 1;
      if (left <= 0) process.exit(0);
    };
    if (!left) process.exit(0);
    for (const srv of servers) {
      srv.closeAllConnections?.();
      srv.close(() => done());
    }
    setTimeout(() => process.exit(0), 1500);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
  let warmed = false;
  for (const host of hosts) {
    const srv = makeServer();
    srv.keepAliveTimeout = 5000;
    servers.push(srv);
    listenHost(srv, host)
      .then(() => {
        if (warmed) return;
        warmed = true;
        catalogOverview({ rpcUrl: RPC_URL }).catch(() => {});
      })
      .catch((err) => {
        console.error(`winkpedia-server ${host}: ${err.message}`);
        process.exit(1);
      });
  }
}
