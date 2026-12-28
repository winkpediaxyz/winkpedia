import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { decompose, runPipeline } from "../agents/orchestrator.js";
import { makeServer } from "../index.js";
import { claimMessage } from "../claims.js";

const KB_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "data", "kb");
const ctx = { rpcUrl: "http://127.0.0.1:1", expectedChainId: 57073n, kbDir: KB_DIR };

test("claim message binds the site with the other signed fields", () => {
  const base = {
    wallet: "0x" + "1".repeat(40),
    name: "example",
    docs: "https://example.com/docs",
    contracts: ["0x" + "2".repeat(40)],
  };
  const empty = claimMessage({ ...base, site: "" });
  const named = claimMessage({ ...base, site: "https://example.com" });
  assert.match(empty, /\nsite \n/);
  assert.match(named, /\nsite https:\/\/example.com\n/);
  assert.notEqual(empty, named);
});

test("decompose: pertanyaan kosong = FAIL (fail-closed)", () => {
  assert.equal(decompose("").ok, false);
  assert.equal(decompose("   ").ok, false);
});

test("decompose: saldo -> balance; bare address -> scan; address+contract -> contract-check; hash -> tx", () => {
  const a = "0x" + "1".repeat(40);
  assert.equal(decompose(`saldo ${a}`).tasks.find((t) => t.kind === "balance").address, a);
  assert.equal(decompose(a).intent, "scan");
  assert.ok(!decompose(a).tasks.some((t) => t.kind === "balance"));
  assert.equal(decompose(`${a} contract?`).tasks.find((t) => t.kind === "contract-check").address, a);
  assert.ok(decompose(`tx 0x${"a".repeat(64)}`).tasks.some((t) => t.kind === "tx"));
});

test("research: what is ink stays on ink facts, not winkpedia substring", async () => {
  const out = await runPipeline("what is ink", { ...ctx, offline: {} });
  assert.equal(out.ok, true);
  assert.match(out.answer, /Ink/);
  assert.match(out.answer, /Kraken/);
  assert.doesNotMatch(out.answer, /concurrency capped at 3/);
  assert.doesNotMatch(out.answer, /Sepolia/);
  assert.equal(out.answer.split("\n\n").length, 1);
  assert.ok(out.trace.length >= 3);
});

test("research: winkpedia question stays on the product summary", async () => {
  const out = await runPipeline("what is winkpedia", { ...ctx, offline: {} });
  assert.equal(out.ok, true);
  assert.match(out.answer, /projects/);
  assert.doesNotMatch(out.answer, /concurrency capped at 3/);
});

test("research: develop question returns the getting started facts", async () => {
  const out = await runPipeline("how do I start developing on ink", { ...ctx, offline: {} });
  assert.equal(out.ok, true);
  assert.match(out.answer, /Foundry or Hardhat/);
});

test("research: ink rpc returns the public endpoint, not the whole entry", async () => {
  const out = await runPipeline("what is the ink rpc", { ...ctx, offline: {} });
  assert.equal(out.ok, true);
  assert.match(out.answer, /rpc-gel\.inkonchain\.com/);
  assert.doesNotMatch(out.answer, /Sepolia/);
});

test("pipeline: balance answer does not prepend an empty kb note", async () => {
  const a = "0x" + "2".repeat(40);
  const out = await runPipeline(`saldo ${a}`, { ...ctx, offline: { balance: { [a]: 10n ** 18n } } });
  assert.equal(out.ok, true);
  assert.doesNotMatch(out.answer, /no cited knowledge base entry|tidak ada entri KB/);
});

test("research: wallet question returns metamask fields, not the identity dump", async () => {
  const out = await runPipeline("how do I add ink to metamask", { ...ctx, offline: {} });
  assert.equal(out.ok, true);
  assert.match(out.answer, /rpc-gel\.inkonchain\.com/);
  assert.match(out.answer, /explorer\.inkonchain\.com/);
  assert.doesNotMatch(out.answer, /Optimism Superchain/);
});

test("research: hookit question returns cited launchpad facts", async () => {
  const out = await runPipeline("what is hookit", { ...ctx, offline: {} });
  assert.equal(out.ok, true);
  assert.match(out.answer, /hookit\.fun/);
  assert.match(out.answer, /0xcf010BA185Fd6ee6027b141e2C32614D673f8258/);
  assert.doesNotMatch(out.answer, /Kraken/);
});

test("research: hookit coin address returns the listed coin, not a balance", async () => {
  const address = "0xcf010BA185Fd6ee6027b141e2C32614D673f8258";
  const out = await runPipeline(`hookit coin ${address}`, {
    ...ctx,
    offline: {
      hookitCoin: {
        [address]: {
          address,
          name: "HOOKIT",
          ticker: "HKT",
          quoteAsset: "ETH",
          factory: "0xAB6eaE3092AE574BEF0A16505FDf137072DCafdd",
          launchId: 2,
          poolId: "0xdc2f8c6d0a436fd2fb35c1003caf4acb25da7b58bd1475c7039917a30cb3ad59",
          hookitUrl: `https://www.hookit.fun/token/${address}`,
          verified: true,
          chain: { live: true, name: "HOOKIT", symbol: "HKT", decimals: 18, launchId: 2 },
        },
      },
    },
  });
  assert.equal(out.ok, true);
  assert.equal(out.verified, true);
  assert.match(out.answer, /HKT/);
  assert.match(out.answer, /hookit\.fun\/token/);
  assert.doesNotMatch(out.answer, /wei/);
});

test("research: unknown question stays unverified and names the jobs", async () => {
  const out = await runPipeline("what is the weather in jakarta", { ...ctx, offline: {} });
  assert.equal(out.ok, true);
  assert.equal(out.verified, false);
  assert.match(out.answer, /no cited knowledge base entry/);
  assert.doesNotMatch(out.answer, /Kraken/);
});

test("pipeline: chain status does not append the identity paragraph", async () => {
  const out = await runPipeline("status chain ink", { ...ctx, offline: { chainId: 57073n, blockNumber: 1234n } });
  assert.equal(out.ok, true);
  assert.match(out.answer, /Ink live/);
  assert.doesNotMatch(out.answer, /Optimism Superchain/);
});

test("pipeline offline: chain-status verified saat chainId cocok", async () => {
  const out = await runPipeline("status chain ink", { ...ctx, offline: { chainId: 57073n, blockNumber: 1234n } });
  assert.equal(out.ok, true);
  assert.match(out.answer, /Ink live/);
  assert.ok(out.citations.length > 0);
  assert.ok(out.trace.length >= 3);
});

test("pipeline offline: chain-status ditandai tidak verified saat id salah", async () => {
  const out = await runPipeline("status chain", { ...ctx, offline: { chainId: 1n, blockNumber: 5n } });
  assert.equal(out.ok, true);
  assert.match(out.answer, /Ink mismatch/);
});

test("pipeline: balance dari fixture, tanpa RPC", async () => {
  const a = "0x" + "2".repeat(40);
  const out = await runPipeline(`saldo ${a}`, { ...ctx, offline: { balance: { [a]: 10n ** 18n } } });
  assert.equal(out.ok, true);
  assert.match(out.answer, /1000000000000000000 wei/);
});

test("pipeline: RPC mati -> jawaban partial/unverified, bukan karang", async () => {
  const a = "0x" + "3".repeat(40);
  const out = await runPipeline(`saldo ${a}`, ctx);
  assert.equal(out.ok, true);
  assert.equal(out.verified, false);
  assert.ok(out.unverified.length > 0);
});

test("HTTP: /health ok, /api/query kosong 400, query offline 200", async () => {
  const srv = makeServer();
  srv.keepAliveTimeout = 1;
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  try {
    const port = srv.address().port;
    const get = async (p, opt) => (await fetch(`http://127.0.0.1:${port}${p}`, opt));
    assert.equal((await get("/health")).status, 200);
    const bad = await get("/api/query", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    assert.equal(bad.status, 400);
    const ok = await get("/api/query", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: "status chain", offline: { chainId: 57073, blockNumber: 7 } }) });
    assert.equal(ok.status, 200);
    const j = await ok.json();
    assert.equal(j.ok, true);
    const huge = await get("/api/query", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: "a".repeat(120000) }) });
    assert.equal(huge.status, 413);
    const hookit = await get("/api/hookit/status");
    assert.equal(hookit.status, 200);
    const hookitBody = await hookit.json();
    assert.equal(typeof hookitBody.verified, "boolean");
    assert.equal(hookitBody.hkt.address, "0xcf010BA185Fd6ee6027b141e2C32614D673f8258");
    const coins = await get("/api/hookit/coins?limit=3");
    assert.equal(coins.status, 200);
    const coinsBody = await coins.json();
    assert.equal(typeof coinsBody.ok, "boolean");
    assert.ok(Array.isArray(coinsBody.coins));
    const badCoin = await get("/api/hookit/coins/0x123");
    assert.equal(badCoin.status, 404);
    const catalog = await get("/api/catalog");
    assert.equal(catalog.status, 200);
    const catalogBody = await catalog.json();
    assert.equal(catalogBody.ok, true);
    assert.equal(typeof catalogBody.protocols, "number");
    assert.ok(catalogBody.protocols >= 8);
    assert.equal(typeof catalogBody.listedUncatalogued, "number");
    const listedFile = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "data", "catalog", "listed.json"), "utf8"));
    const listedCatalogued = listedFile.apps.filter((app) => app.catalogued).length;
    const listedUncatalogued = listedFile.apps.filter((app) => !app.catalogued).length;
    assert.equal(catalogBody.listed, listedFile.apps.length);
    assert.equal(catalogBody.listedUncatalogued, listedUncatalogued);
    const listed = await get("/api/catalog/listed");
    assert.equal(listed.status, 200);
    const listedBody = await listed.json();
    assert.equal(listedBody.ok, true);
    assert.equal(listedBody.total, listedFile.apps.length);
    assert.equal(listedBody.catalogued, listedCatalogued);
    assert.equal(listedBody.uncatalogued, listedUncatalogued);
    const otomateFun = listedBody.apps.find((app) => app.name === "otomate.fun");
    const otomate = listedBody.apps.find((app) => app.name === "otomate");
    assert.equal(otomateFun?.catalogued, true);
    assert.equal(otomateFun?.slug, "otomate");
    assert.equal(otomate?.catalogued, false);
    assert.equal(otomate?.slug, null);
    const collisions = await get("/api/catalog/collisions?q=tydro");
    assert.equal(collisions.status, 200);
    const collisionBody = await collisions.json();
    assert.equal(collisionBody.ok, true);
    assert.ok(collisionBody.protocols.some((p) => p.slug === "tydro"));
    const protocols = await get("/api/catalog/protocols");
    assert.equal(protocols.status, 200);
    const protocolBody = await protocols.json();
    assert.ok(Array.isArray(protocolBody.protocols));
    const tydro = await get("/api/catalog/protocols/tydro");
    assert.equal(tydro.status, 200);
    const tydroBody = await tydro.json();
    assert.equal(tydroBody.protocol.slug, "tydro");
    const missingProtocol = await get("/api/catalog/protocols/does-not-exist");
    assert.equal(missingProtocol.status, 404);
    const search = await get("/api/catalog/search?q=nado");
    assert.equal(search.status, 200);
    const searchBody = await search.json();
    assert.ok(searchBody.protocols.some((p) => p.slug === "nado"));
    const ships = await get("/api/catalog/ships?limit=40");
    assert.equal(ships.status, 200);
    const shipsBody = await ships.json();
    assert.ok(Array.isArray(shipsBody.ships));
    for (let i = 1; i < shipsBody.ships.length; i += 1) {
      const newer = Date.parse(shipsBody.ships[i - 1].at || "");
      const older = Date.parse(shipsBody.ships[i].at || "");
      assert.ok(newer >= older, "ships stay newest first across time zones");
    }
    const keys = shipsBody.ships.map((ship) => `${ship.protocol}|${String(ship.title || "").toLowerCase()}`);
    assert.equal(keys.length, new Set(keys).size, "a tag and its commit stay one release");
    const scan = await get("/api/catalog/scan/0x2816cf15F6d2A220E789aA011D5EE4eB6c47FEbA");
    assert.equal(scan.status, 200);
    const scanBody = await scan.json();
    assert.equal(scanBody.kind, "protocol");
    const cors = await get("/api/catalog", { headers: { origin: "https://tydro.com" } });
    assert.equal(cors.headers.get("access-control-allow-origin"), "*");
    const owner = await get("/api/catalog/owner/0xf644a72af03ace8dd79809482e5104cf227c6a98");
    assert.equal(owner.status, 200);
    const ownerBody = await owner.json();
    assert.equal(ownerBody.ok, true);
    assert.ok(Array.isArray(ownerBody.matches));
    assert.ok(Array.isArray(ownerBody.unread));
    assert.ok(Array.isArray(ownerBody.noOwner));
    assert.ok(ownerBody.matches.some((row) => row.slug === "hookit" && row.contractName === "factory v3"));
    assert.ok(ownerBody.noOwner.some((row) => row.slug === "hookit" && row.contractName === "hkt"));
    assert.ok(!ownerBody.unread.some((row) => row.slug === "hookit" && row.contractName === "hkt"));
    const record = await get("/api/catalog/record/0x8098eD381d8145682618Eb2de779dB0d06d4050a?chain=57073");
    assert.equal(record.status, 200);
    const recordBody = await record.json();
    assert.equal(recordBody.ok, true);
    assert.equal(recordBody.kind, "protocol");
    assert.equal(recordBody.slug, "hookit");
    assert.equal(typeof recordBody.activity, "string");
    assert.equal(typeof recordBody.contractsLive, "number");
    const foreign = await get("/api/catalog/record/0x8098eD381d8145682618Eb2de779dB0d06d4050a?chain=1");
    assert.equal(foreign.status, 400);
    const mcp = await get("/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) });
    assert.equal(mcp.status, 200);
    const mcpBody = await mcp.json();
    assert.ok((mcpBody.result?.tools || []).some((tool) => tool.name === "winkpedia_record"));
    const claim = await get("/api/catalog/claims", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: "0x" + "1".repeat(40), name: "example", docs: "https://example.com", contracts: ["0x" + "2".repeat(40)] }) });
    assert.equal(claim.status, 400);
    const claimRead = await get("/api/catalog/claims/claim-abc123");
    assert.equal(claimRead.status, 404);
    const badScan = await get("/api/catalog/scan/0x123");
    assert.equal(badScan.status, 404);
    const askTydro = await get("/api/query", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: "what is tydro" }) });
    assert.equal(askTydro.status, 200);
    const askTydroBody = await askTydro.json();
    assert.match(String(askTydroBody.answer || ""), /tydro/i);
  } finally {
    srv.closeAllConnections?.();
    srv.close();
  }
});

function freePort() {
  return new Promise((resolve, reject) => {
    const socket = createServer();
    socket.listen(0, "127.0.0.1", () => {
      const address = socket.address();
      const port = typeof address === "object" && address ? address.port : 0;
      socket.close((err) => (err ? reject(err) : resolve(port)));
    });
    socket.on("error", reject);
  });
}

test("SIGTERM closes the api and frees the port", async () => {
  const port = await freePort();
  const child = spawn(process.execPath, ["index.js"], {
    cwd: join(dirname(fileURLToPath(import.meta.url)), ".."),
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const started = Date.now();
  let healthy = false;
  while (Date.now() - started < 4000) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/health`);
      if (res.ok) {
        healthy = true;
        break;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  assert.equal(healthy, true);
  const exited = new Promise((resolve) => child.once("exit", (code, signal) => resolve({ code, signal })));
  child.kill("SIGTERM");
  const result = await Promise.race([
    exited,
    new Promise((_, reject) => setTimeout(() => reject(new Error("api did not exit after SIGTERM")), 3000)),
  ]);
  assert.equal(result.code, 0);
  const rebound = createServer();
  await new Promise((resolve, reject) => {
    rebound.once("error", reject);
    rebound.listen(port, "127.0.0.1", resolve);
  });
  await new Promise((resolve) => rebound.close(resolve));
});
