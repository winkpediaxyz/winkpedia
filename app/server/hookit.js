import { chainId, getCode, rpcCall } from "./rpc.js";

export const HOOKIT = {
  site: "https://www.hookit.fun",
  docs: "https://www.hookit.fun/docs",
  integrations: "https://www.hookit.fun/docs/integrations/ink.json",
  launches: "https://www.hookit.fun/api/launches",
  hkt: "0xcf010BA185Fd6ee6027b141e2C32614D673f8258",
  factory: "0x8098eD381d8145682618Eb2de779dB0d06d4050a",
  router: "0x163e77A0Ac77dC88c918527038feac6E8AEB80E8",
  hook: "0xCc3481b6Dbae518fb710447F8b0c6E67302F3ffF",
};

const TOKEN_LAUNCH_ID = "0x2300f67b";
const ADDR = /^0x[a-fA-F0-9]{40}$/;

const decodeString = (hex) => {
  if (typeof hex !== "string" || !hex.startsWith("0x") || hex.length < 130) return null;
  const buf = Buffer.from(hex.slice(2), "hex");
  if (buf.length < 64) return null;
  const len = Number(BigInt(`0x${buf.subarray(32, 64).toString("hex")}`));
  if (!Number.isInteger(len) || len < 0 || 64 + len > buf.length) return null;
  return buf.subarray(64, 64 + len).toString("utf8");
};

const codeBytes = (code) => (typeof code === "string" && code.startsWith("0x") ? (code.length - 2) / 2 : 0);

const padAddr = (addr) => addr.toLowerCase().replace(/^0x/, "").padStart(64, "0");

async function readTokenField(rpcUrl, token, data) {
  const r = await rpcCall(rpcUrl, "eth_call", [{ to: token, data }, "latest"]);
  return r.ok ? r.result : null;
}

let launchCache = { at: 0, pools: null };
let launchInflight = null;

async function refreshLaunches() {
  const res = await fetch(HOOKIT.launches, {
    headers: { "user-agent": "winkpedia-agent/0.1", accept: "application/json" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) throw new Error(`hookit launches HTTP ${res.status}`);
  const body = await res.json();
  if (!Array.isArray(body?.pools)) throw new Error("hookit launches unreadable");
  launchCache = { at: Date.now(), pools: body.pools };
  return launchCache.pools;
}

async function fetchLaunches({ wait = false } = {}) {
  if (Date.now() - launchCache.at < 60_000 && Array.isArray(launchCache.pools)) return launchCache.pools;
  if (!launchInflight) {
    const pending = refreshLaunches().finally(() => {
      launchInflight = null;
    });
    pending.catch(() => {});
    launchInflight = pending;
  }
  if (!wait && Array.isArray(launchCache.pools)) return launchCache.pools;
  return launchInflight;
}

function enabledModules(hooks) {
  if (!hooks || typeof hooks !== "object") return [];
  return Object.entries(hooks)
    .filter(([, on]) => on === true)
    .map(([name]) => name);
}

export function normalizeCoin(pool) {
  const address = typeof pool?.contractAddress === "string" ? pool.contractAddress : null;
  if (!address || !ADDR.test(address)) return null;
  return {
    address,
    name: typeof pool.name === "string" ? pool.name : null,
    ticker: typeof pool.ticker === "string" ? pool.ticker : null,
    quoteAsset: typeof pool.quoteAsset === "string" ? pool.quoteAsset : null,
    factory: typeof pool.factory === "string" ? pool.factory : null,
    launchId: Number.isFinite(Number(pool.launchId)) ? Number(pool.launchId) : null,
    poolId: typeof pool.poolId === "string" ? pool.poolId : null,
    hooksAddress: typeof pool.hooksAddress === "string" ? pool.hooksAddress : null,
    creator: typeof pool.creator === "string" ? pool.creator : null,
    launchedAt: Number.isFinite(Number(pool.launchedAt)) ? Number(pool.launchedAt) : null,
    rail: typeof pool.rail === "string" ? pool.rail : null,
    hookType: typeof pool.hookType === "string" ? pool.hookType : null,
    modules: enabledModules(pool.hooks),
    marketCap: typeof pool.marketCap === "number" ? pool.marketCap : null,
    volume24h: typeof pool.volume24h === "number" ? pool.volume24h : null,
    trades24h: typeof pool.trades24h === "number" ? pool.trades24h : null,
    hookitUrl: `${HOOKIT.site}/token/${address}`,
    source: HOOKIT.launches,
  };
}

function matchesQuery(coin, q) {
  if (!q) return true;
  const needle = q.toLowerCase();
  return [coin.address, coin.name, coin.ticker, coin.quoteAsset, coin.factory]
    .filter(Boolean)
    .some((v) => String(v).toLowerCase().includes(needle));
}

function rankCoin(coin, needle) {
  const ticker = String(coin.ticker || "").toLowerCase();
  const name = String(coin.name || "").toLowerCase();
  const address = String(coin.address || "").toLowerCase();
  if (address === HOOKIT.hkt.toLowerCase() && (needle === "hkt" || needle === "hookit" || needle === address)) return 5;
  if (ticker === needle || address === needle) return 4;
  if (ticker.startsWith(needle) || name === needle) return 3;
  if (ticker.includes(needle) || name.includes(needle) || address.includes(needle)) return 2;
  return 1;
}

export async function listHookitCoins({ q = "", limit = 40, wait = false } = {}) {
  const pools = await fetchLaunches({ wait });
  const coins = pools.map(normalizeCoin).filter(Boolean);
  coins.sort((a, b) => (b.launchedAt || 0) - (a.launchedAt || 0));
  const needle = String(q || "").trim().toLowerCase();
  const filtered = coins.filter((c) => matchesQuery(c, needle));
  if (needle) {
    filtered.sort((a, b) => rankCoin(b, needle) - rankCoin(a, needle) || (b.launchedAt || 0) - (a.launchedAt || 0));
  }
  const cap = Math.min(Math.max(Number(limit) || 40, 1), 80);
  return {
    ok: true,
    verified: true,
    total: coins.length,
    matched: filtered.length,
    coins: filtered.slice(0, cap),
    source: HOOKIT.launches,
  };
}

async function readLaunchId(rpcUrl, factory, token) {
  if (!factory || !ADDR.test(factory)) return null;
  const r = await rpcCall(rpcUrl, "eth_call", [{ to: factory, data: TOKEN_LAUNCH_ID + padAddr(token) }, "latest"]);
  if (!r.ok || typeof r.result !== "string" || r.result === "0x") return null;
  try {
    return Number(BigInt(r.result));
  } catch {
    return null;
  }
}

export async function readHookitCoin({ rpcUrl, address, offline }) {
  if (!ADDR.test(String(address || ""))) {
    return { ok: false, verified: false, error: "address invalid" };
  }
  if (offline?.hookitCoin) {
    const coin = offline.hookitCoin[address] || offline.hookitCoin[address.toLowerCase()];
    if (!coin) return { ok: false, verified: false, error: "hookit coin missing from fixture" };
    return { ok: true, verified: coin.verified !== false, coin, source: HOOKIT.launches };
  }

  let listed = null;
  try {
    const one = await fetch(`${HOOKIT.launches}/${address}`, {
      headers: { "user-agent": "winkpedia-agent/0.1", accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });
    if (one.ok) {
      const body = await one.json();
      listed = normalizeCoin(body?.pool);
    }
  } catch {
    listed = null;
  }
  if (!listed) {
    try {
      const pools = await fetchLaunches();
      listed = pools.map(normalizeCoin).find((c) => c && c.address.toLowerCase() === address.toLowerCase()) || null;
    } catch (e) {
      return { ok: false, verified: false, error: e.message };
    }
  }
  if (!listed) return { ok: false, verified: false, error: "coin is not on the hookit launches list" };

  const [code, nameHex, symbolHex, decimalsHex, launchId] = await Promise.all([
    getCode(rpcUrl, listed.address).catch(() => null),
    readTokenField(rpcUrl, listed.address, "0x06fdde03").catch(() => null),
    readTokenField(rpcUrl, listed.address, "0x95d89b41").catch(() => null),
    readTokenField(rpcUrl, listed.address, "0x313ce567").catch(() => null),
    readLaunchId(rpcUrl, listed.factory, listed.address).catch(() => null),
  ]);

  const chain = {
    live: codeBytes(code) > 0,
    bytes: codeBytes(code),
    read: code === null ? "unread" : codeBytes(code) > 0 ? "live" : "not live",
    name: decodeString(nameHex),
    symbol: decodeString(symbolHex),
    decimals: decimalsHex ? Number(BigInt(decimalsHex)) : null,
    launchId,
  };
  const nameOk = !listed.name || !chain.name || listed.name.toLowerCase() === chain.name.toLowerCase();
  const symbolOk = !listed.ticker || !chain.symbol || listed.ticker.toLowerCase() === chain.symbol.toLowerCase();
  const launchOk = listed.launchId === null || launchId === null ? false : listed.launchId === launchId;
  const verified = chain.live && nameOk && symbolOk && launchOk && chain.decimals === 18;
  return {
    ok: true,
    verified,
    coin: { ...listed, chain },
    source: HOOKIT.launches,
    error: verified ? null : "hookit coin reads incomplete",
  };
}

export async function readHookitStatus({ rpcUrl, expectedChainId }) {
  const [id, hktCode, factoryCode, routerCode, hookCode, nameHex, symbolHex, decimalsHex, supplyHex] = await Promise.all([
    chainId(rpcUrl).catch(() => null),
    getCode(rpcUrl, HOOKIT.hkt).catch(() => null),
    getCode(rpcUrl, HOOKIT.factory).catch(() => null),
    getCode(rpcUrl, HOOKIT.router).catch(() => null),
    getCode(rpcUrl, HOOKIT.hook).catch(() => null),
    readTokenField(rpcUrl, HOOKIT.hkt, "0x06fdde03").catch(() => null),
    readTokenField(rpcUrl, HOOKIT.hkt, "0x95d89b41").catch(() => null),
    readTokenField(rpcUrl, HOOKIT.hkt, "0x313ce567").catch(() => null),
    readTokenField(rpcUrl, HOOKIT.hkt, "0x18160ddd").catch(() => null),
  ]);

  const name = decodeString(nameHex);
  const symbol = decodeString(symbolHex);
  const decimals = decimalsHex ? Number(BigInt(decimalsHex)) : null;
  const totalSupply = supplyHex ? BigInt(supplyHex).toString() : null;
  const contracts = {
    hkt: { address: HOOKIT.hkt, bytes: codeBytes(hktCode), live: codeBytes(hktCode) > 0 },
    factory: { address: HOOKIT.factory, bytes: codeBytes(factoryCode), live: codeBytes(factoryCode) > 0 },
    router: { address: HOOKIT.router, bytes: codeBytes(routerCode), live: codeBytes(routerCode) > 0 },
    hook: { address: HOOKIT.hook, bytes: codeBytes(hookCode), live: codeBytes(hookCode) > 0 },
  };
  const contractsLive = Object.values(contracts).every((c) => c.live);
  const tokenOk = name === "HOOKIT" && symbol === "HKT" && decimals === 18 && totalSupply !== null;
  const chainOk = id !== null && id === expectedChainId;

  let pools = null;
  let poolsError = null;
  try {
    pools = (await fetchLaunches()).length;
  } catch (e) {
    poolsError = e.message;
  }

  const verified = chainOk && contractsLive && tokenOk;
  return {
    ok: verified,
    verified,
    chainId: id === null ? null : id.toString(),
    hkt: { address: HOOKIT.hkt, name, symbol, decimals, totalSupply },
    contracts,
    pools,
    poolsSource: HOOKIT.launches,
    error: verified ? null : "hookit reads incomplete",
    poolsError,
  };
}
