import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { classifyOwnerCall, ethCall, getCode } from "./rpc.js";
import { listHookitCoins, readHookitCoin } from "./hookit.js";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const CATALOG_FILE = process.env.CATALOG_FILE || join(ROOT, "data", "catalog", "protocols.json");
const LISTED_FILE = process.env.LISTED_FILE || join(ROOT, "data", "catalog", "listed.json");
const RUNTIME_DIR = process.env.CATALOG_RUNTIME_DIR || join(ROOT, "data", "catalog", ".runtime");
const ADDR = /^0x[a-fA-F0-9]{40}$/;
const GH_HEADERS = {
  accept: "application/vnd.github+json",
  "user-agent": "winkpedia-catalog/0.1",
};

function githubHeaders() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  return token ? { ...GH_HEADERS, authorization: `Bearer ${token}` } : GH_HEADERS;
}
const execFileAsync = promisify(execFile);

const codeBytes = (code) => (typeof code === "string" && code.startsWith("0x") ? (code.length - 2) / 2 : 0);

function readRuntime(name) {
  try {
    return JSON.parse(readFileSync(join(RUNTIME_DIR, name), "utf8"));
  } catch {
    return null;
  }
}

function writeRuntime(name, value) {
  try {
    mkdirSync(RUNTIME_DIR, { recursive: true });
    const target = join(RUNTIME_DIR, name);
    const tmp = `${target}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(value));
    renameSync(tmp, target);
  } catch {
    // a failed cache write must not fail the live read.
  }
}

const diskProtocols = readRuntime("protocols.json");
const diskShips = readRuntime("ships.json");
const diskOverview = readRuntime("overview.json");
let protocolCache = { at: 0, value: diskProtocols && diskProtocols.ok ? diskProtocols : null };
let shipCache = { at: 0, value: diskShips && diskShips.ok ? diskShips : null };
let overviewCache = { at: 0, value: diskOverview && diskOverview.ok ? diskOverview : null };
let protocolInflight = null;
let shipInflight = null;
let overviewInflight = null;
const ownerCache = new Map();
const OWNER_SELECTOR = "0x8da5cb5b";

export function loadProtocols() {
  const raw = JSON.parse(readFileSync(CATALOG_FILE, "utf8"));
  return Array.isArray(raw.protocols) ? raw.protocols : [];
}

export function loadListed() {
  const raw = JSON.parse(readFileSync(LISTED_FILE, "utf8"));
  return {
    source: raw.source || "https://inkonchain.com/apps",
    retrievedAt: raw.retrievedAt || null,
    note: raw.note || "a listing is not a catalog record.",
    apps: Array.isArray(raw.apps) ? raw.apps : [],
  };
}

async function checkContracts(rpcUrl, contracts) {
  return Promise.all(
    (contracts || []).map(async (item) => {
      const address = item.address;
      if (!ADDR.test(address)) {
        return { ...item, live: false, bytes: 0, read: "unread" };
      }
      try {
        const code = await getCode(rpcUrl, address);
        if (code === null) return { ...item, live: false, bytes: 0, read: "unread" };
        const bytes = codeBytes(code);
        if (bytes > 0) return { ...item, live: true, bytes, read: "live" };
        return { ...item, live: false, bytes: 0, read: "not live" };
      } catch {
        return { ...item, live: false, bytes: 0, read: "unread" };
      }
    }),
  );
}

function isoAt(value) {
  if (typeof value !== "string" || !value) return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? value : new Date(ms).toISOString();
}

function mapGithubCommits(repo, body) {
  if (!Array.isArray(body)) throw new Error(`github ${repo} unreadable`);
  return body.map((row) => ({
    title: String(row?.commit?.message || "").split("\n")[0] || "commit",
    at: isoAt(row?.commit?.committer?.date || row?.commit?.author?.date || null),
    source: row?.html_url || `https://github.com/${repo}`,
    repo,
    kind: "commit",
  }));
}

function mapGithubReleases(repo, body) {
  if (!Array.isArray(body)) throw new Error(`github ${repo} releases unreadable`);
  return body
    .filter((row) => row && !row.draft)
    .map((row) => ({
      title: String(row.name || row.tag_name || "release"),
      at: isoAt(row.published_at || row.created_at || null),
      source: row.html_url || `https://github.com/${repo}/releases`,
      repo,
      kind: "release",
    }));
}

function shipRank(ship) {
  const title = String(ship.title || "").toLowerCase();
  if (
    title.startsWith("merge pull request") ||
    title.startsWith("agents.md") ||
    /\b(chore|ci|docs|test|lint|housekeeping|prettier|foundry)\b/.test(title) ||
    /\b(pin|bump node|github actions)\b/.test(title)
  ) {
    return 2;
  }
  if (ship.kind === "release" || ship.kind === "npm" || /^v?\d+\.\d+/.test(title) || title.startsWith("release:")) return 0;
  return 1;
}

function shipKey(ship) {
  return `${ship.protocol || ""}|${String(ship.title || "").trim().toLowerCase()}`;
}

function preferShip(current, next) {
  const rank = { release: 0, npm: 0, commit: 1 };
  const currentRank = rank[current.kind] ?? 1;
  const nextRank = rank[next.kind] ?? 1;
  if (nextRank < currentRank) return next;
  if (nextRank > currentRank) return current;
  return shipTime(next) > shipTime(current) ? next : current;
}

function dedupeShips(ships) {
  const seen = new Map();
  for (const ship of ships) {
    const key = shipKey(ship);
    const prev = seen.get(key);
    seen.set(key, prev ? preferShip(prev, ship) : ship);
  }
  return [...seen.values()];
}

function countedShips(ships) {
  return sortShips(dedupeShips(ships.filter((ship) => shipRank(ship) <= 1)));
}

function shipTime(ship) {
  const ms = Date.parse(ship?.at || "");
  return Number.isNaN(ms) ? 0 : ms;
}

function sortShips(ships) {
  return [...ships].sort((a, b) => shipTime(b) - shipTime(a));
}

function isRecentShip(ship, days = 30) {
  if (!ship?.at) return false;
  const at = Date.parse(ship.at);
  if (Number.isNaN(at)) return false;
  return Date.now() - at <= days * 24 * 60 * 60 * 1000;
}

function latestPerProject(ships) {
  const seen = new Set();
  const out = [];
  for (const ship of sortShips(ships)) {
    if (!isRecentShip(ship) || shipRank(ship) > 1) continue;
    if (seen.has(ship.protocol)) continue;
    seen.add(ship.protocol);
    out.push(ship);
  }
  return out;
}

async function readGithubApi(repo) {
  const url = `https://api.github.com/repos/${repo}/commits?per_page=12`;
  const res = await fetch(url, { headers: githubHeaders(), signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`github ${repo} HTTP ${res.status}`);
  return mapGithubCommits(repo, await res.json());
}

async function readGhCli(repo) {
  const { stdout } = await execFileAsync("gh", ["api", `repos/${repo}/commits?per_page=12`], {
    timeout: 15_000,
    maxBuffer: 1_000_000,
  });
  return mapGithubCommits(repo, JSON.parse(stdout));
}

const gitBundleCache = new Map();

async function readGitBundle(repo, { fresh = false } = {}) {
  const hit = gitBundleCache.get(repo);
  if (!fresh && hit && Date.now() - hit.at < 60_000) return hit.promise;
  const promise = (async () => {
    const dir = await mkdtemp(join(tmpdir(), "wink-ship-"));
    try {
      await execFileAsync("git", ["clone", "--bare", "--quiet", `https://github.com/${repo}.git`, dir], {
        timeout: 40_000,
      });
      const [{ stdout: log }, { stdout: tags }] = await Promise.all([
        execFileAsync("git", ["-C", dir, "log", "-12", "--pretty=format:%H%x09%cI%x09%s"], { timeout: 10_000 }),
        execFileAsync(
          "git",
          ["-C", dir, "for-each-ref", "--sort=-creatordate", "--count=3", "--format=%(refname:short)%09%(creatordate:iso-strict)%09%(objectname)", "refs/tags"],
          { timeout: 10_000 },
        ),
      ]);
      const commits = log
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [sha, at, ...rest] = line.split("\t");
          return {
            title: rest.join("\t") || "commit",
            at: isoAt(at || null),
            source: `https://github.com/${repo}/commit/${sha}`,
            repo,
            kind: "commit",
          };
        });
      const releases = tags
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [tag, at] = line.split("\t");
          return {
            title: tag || "release",
            at: isoAt(at || null),
            source: `https://github.com/${repo}/releases/tag/${encodeURIComponent(tag || "")}`,
            repo,
            kind: "release",
          };
        });
      return { commits, releases };
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  })();
  gitBundleCache.set(repo, { at: Date.now(), promise });
  return promise;
}

async function readGitClone(repo, { fresh = false } = {}) {
  const bundle = await readGitBundle(repo, { fresh });
  return bundle.commits;
}

async function readGithubCommits(repo, { fresh = false } = {}) {
  const errors = [];
  for (const read of [readGithubApi, readGhCli, (name) => readGitClone(name, { fresh })]) {
    try {
      const commits = await read(repo);
      if (commits.length) return commits;
    } catch (e) {
      errors.push(e.message);
    }
  }
  throw new Error(errors.join("; ") || `github ${repo} unread`);
}

async function readGithubReleasesApi(repo) {
  const url = `https://api.github.com/repos/${repo}/releases?per_page=3`;
  const res = await fetch(url, { headers: githubHeaders(), signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`github ${repo} releases HTTP ${res.status}`);
  return mapGithubReleases(repo, await res.json());
}

async function readGithubReleasesCli(repo) {
  const { stdout } = await execFileAsync("gh", ["api", `repos/${repo}/releases?per_page=3`], {
    timeout: 15_000,
    maxBuffer: 1_000_000,
  });
  return mapGithubReleases(repo, JSON.parse(stdout));
}

async function readGitCloneReleases(repo, { fresh = false } = {}) {
  const bundle = await readGitBundle(repo, { fresh });
  return bundle.releases;
}

async function readGithubReleases(repo, { fresh = false } = {}) {
  for (const read of [readGithubReleasesApi, readGithubReleasesCli, (name) => readGitCloneReleases(name, { fresh })]) {
    try {
      const releases = await read(repo);
      if (releases.length) return releases;
    } catch {
      // releases are optional. commits still count as a public source.
    }
  }
  return [];
}

async function readNpmShips(pkg) {
  const url = `https://registry.npmjs.org/${pkg}`;
  const res = await fetch(url, {
    headers: { accept: "application/json", "user-agent": "winkpedia-catalog/0.1" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`npm ${pkg} HTTP ${res.status}`);
  const body = await res.json();
  const time = body?.time && typeof body.time === "object" ? body.time : {};
  return Object.entries(time)
    .filter(([version]) => version !== "created" && version !== "modified" && !/stage|alpha|beta|rc/i.test(version))
    .map(([version, at]) => ({
      title: `${pkg} ${version}`,
      at: isoAt(typeof at === "string" ? at : null),
      source: `https://www.npmjs.com/package/${pkg}/v/${version}`,
      repo: pkg,
      kind: "npm",
    }));
}

const shipReadCache = new Map();

async function readShips(protocol, { fresh = false } = {}) {
  const hit = shipReadCache.get(protocol.slug);
  if (!fresh && hit && Date.now() - hit.at < 60_000) return hit.promise;
  const promise = readShipsFresh(protocol, { fresh });
  shipReadCache.set(protocol.slug, { at: Date.now(), promise });
  return promise;
}

async function readShipsFresh(protocol, { fresh = false } = {}) {
  const ships = [];
  const unread = [];
  for (const src of protocol.shipSources || []) {
    try {
      let items = [];
      if (src.kind === "github-commits" && src.repo) {
        const [releases, commits] = await Promise.all([
          readGithubReleases(src.repo, { fresh }),
          readGithubCommits(src.repo, { fresh }),
        ]);
        items = [...releases, ...commits];
      } else if (src.kind === "npm" && src.package) {
        items = await readNpmShips(src.package);
      } else {
        continue;
      }
      for (const item of items) {
        ships.push({
          protocol: protocol.slug,
          name: protocol.name,
          title: item.title,
          at: item.at,
          source: item.source,
          repo: item.repo,
          kind: item.kind || "commit",
        });
      }
    } catch (e) {
      unread.push({ repo: src.repo || src.package, error: e.message });
    }
  }
  return { ships: countedShips(ships), unread, sourceRead: ships.length > 0 };
}

function lastShipOf(ships) {
  return countedShips(ships)[0] || null;
}

export async function readProtocol(slug, { rpcUrl, fresh = false } = {}) {
  const protocol = loadProtocols().find((p) => p.slug === slug);
  if (!protocol) return { ok: false, error: "protocol is not in the catalog" };
  const [contracts, shipRead] = await Promise.all([
    checkContracts(rpcUrl, protocol.contracts),
    readShips(protocol, { fresh }),
  ]);
  const live = contracts.filter((c) => c.live).length;
  const lastShip = lastShipOf(shipRead.ships);
  const example = !lastShip && live > 0 && shipRead.unread.length === 0;
  return {
    ok: true,
    protocol: {
      ...protocol,
      contracts,
      contractsLive: live,
      contractsTotal: contracts.length,
      lastShip,
      ships: shipRead.ships,
      shipUnread: shipRead.unread,
      example,
      activity: lastShip ? "release read" : example ? "live example" : shipRead.sourceRead ? "source read" : "unknown",
    },
  };
}

async function refreshProtocols(rpcUrl) {
  const reads = await Promise.all(loadProtocols().map((item) => readProtocol(item.slug, { rpcUrl, fresh: true })));
  const protocols = reads.filter((read) => read.ok).map((read) => read.protocol);
  const value = {
    ok: true,
    chainId: 57073,
    total: protocols.length,
    protocols,
    source: CATALOG_FILE,
  };
  protocolCache = { at: Date.now(), value };
  writeRuntime("protocols.json", value);
  return value;
}

export async function listProtocols({ rpcUrl, wait = false } = {}) {
  if (Date.now() - protocolCache.at < 60_000 && protocolCache.value) return protocolCache.value;
  if (!protocolInflight) {
    const pending = refreshProtocols(rpcUrl).finally(() => {
      protocolInflight = null;
    });
    pending.catch(() => {});
    protocolInflight = pending;
  }
  if (!wait && protocolCache.value) return protocolCache.value;
  return protocolInflight;
}

async function refreshShips(rpcUrl) {
  const ships = [];
  const unread = [];
  const reads = await Promise.all(loadProtocols().map(async (protocol) => ({ protocol, read: await readShips(protocol) })));
  for (const { protocol, read } of reads) {
    ships.push(...read.ships);
    unread.push(...read.unread.map((u) => ({ protocol: protocol.slug, ...u })));
  }
  const ranked = countedShips(ships);
  const value = { ok: true, total: ranked.length, ships: ranked, unread, source: "github releases, counted commits, and npm versions named by the catalog" };
  shipCache = { at: Date.now(), value };
  writeRuntime("ships.json", value);
  return value;
}

function sliceShips(value, limit) {
  return { ...value, ships: value.ships.slice(0, limit) };
}

export async function listShips({ rpcUrl, limit = 20, wait = false } = {}) {
  if (Date.now() - shipCache.at < 60_000 && shipCache.value) {
    return sliceShips(shipCache.value, limit);
  }
  if (!shipInflight) {
    const pending = refreshShips(rpcUrl).finally(() => {
      shipInflight = null;
    });
    pending.catch(() => {});
    shipInflight = pending;
  }
  if (!wait && shipCache.value) return sliceShips(shipCache.value, limit);
  const value = await shipInflight;
  return { ...value, ships: value.ships.slice(0, Math.min(Math.max(Number(limit) || 20, 1), 40)) };
}

function launchRecord(coin) {
  return {
    kind: "launch",
    address: coin.address,
    name: coin.name,
    ticker: coin.ticker,
    quoteAsset: coin.quoteAsset,
    factory: coin.factory,
    launchId: coin.launchId,
    launchedAt: coin.launchedAt,
    href: `/hookit/${coin.address}`,
    source: coin.source,
  };
}

export async function searchCatalog({ q = "", rpcUrl, limit = 20, wait = false } = {}) {
  const needle = String(q || "").trim();
  const protocols = loadProtocols();
  const protocolHits = protocols
    .filter((p) => {
      if (!needle) return true;
      const blob = [p.slug, p.name, p.primary, ...(p.contracts || []).flatMap((c) => [c.name, c.address])].join(" ").toLowerCase();
      return blob.includes(needle.toLowerCase());
    })
    .slice(0, limit)
    .map((p) => ({
      kind: "protocol",
      slug: p.slug,
      name: p.name,
      primary: p.primary,
      href: `/project/${p.slug}`,
    }));

  let launches = [];
  let launchTotal = 0;
  let launchError = null;
  try {
    const list = await listHookitCoins({ q: needle, limit, wait });
    launches = (list.coins || []).map(launchRecord);
    launchTotal = list.matched ?? launches.length;
  } catch (e) {
    launchError = e.message;
  }

  const listed = loadListed();
  const listedHits = listed.apps
    .filter((app) => {
      if (!needle) return !app.catalogued;
      return String(app.name || "").toLowerCase().includes(needle.toLowerCase());
    })
    .slice(0, limit)
    .map((app) => ({
      kind: "listed",
      name: app.name,
      slug: app.slug,
      catalogued: Boolean(app.catalogued),
      href: app.catalogued && app.slug ? `/project/${app.slug}` : null,
      source: listed.source,
    }));

  const collision = Boolean(needle) && protocolHits.length > 0 && launches.length > 0;

  return {
    ok: true,
    q: needle,
    protocols: protocolHits,
    launches,
    listed: listedHits,
    launchTotal,
    launchError,
    collision,
    note: "projects, hookit coins, and listed apps stay on their own lists. a ticker can point at more than one contract.",
  };
}

export function listListed() {
  const listed = loadListed();
  const catalogued = listed.apps.filter((app) => app.catalogued);
  const uncatalogued = listed.apps.filter((app) => !app.catalogued);
  const cataloguedSlugs = new Set(catalogued.map((app) => app.slug).filter(Boolean));
  return {
    ok: true,
    source: listed.source,
    retrievedAt: listed.retrievedAt,
    note: listed.note,
    total: listed.apps.length,
    catalogued: cataloguedSlugs.size,
    uncatalogued: uncatalogued.length,
    apps: listed.apps,
  };
}

export async function listCollisions({ q = "hookit", rpcUrl, limit = 8, wait = false } = {}) {
  const search = await searchCatalog({ q, rpcUrl, limit, wait });
  return {
    ok: true,
    q: search.q,
    collision: Boolean(search.collision),
    protocols: search.protocols,
    launches: search.launches,
    launchTotal: search.launchTotal,
    note: "the same ticker can hit a project and hookit coins. the lists stay apart.",
  };
}

async function mapPool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      out[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}

export async function readOwners({ address, rpcUrl }) {
  if (!ADDR.test(address)) return { ok: false, error: "address must be a 20-byte hex contract or wallet" };
  const key = address.toLowerCase();
  const cached = ownerCache.get(key);
  if (cached && Date.now() - cached.at < 30000) return cached.value;

  const wallet = key;
  const rows = [];
  for (const protocol of loadProtocols()) {
    for (const contract of protocol.contracts || []) {
      if (!ADDR.test(contract.address)) continue;
      rows.push({
        slug: protocol.slug,
        name: protocol.name,
        contract: contract.address,
        contractName: contract.name,
      });
    }
  }

  const reads = await mapPool(rows, 8, async (row) => {
    try {
      const call = await ethCall(rpcUrl, row.contract, OWNER_SELECTOR);
      return { ...row, ...classifyOwnerCall(call) };
    } catch {
      return { ...row, read: "unread" };
    }
  });

  const matches = reads.filter((row) => row.read === "ok" && row.owner === wallet).map(({ read, ...row }) => row);
  const unread = reads.filter((row) => row.read === "unread").map(({ read, owner, ...row }) => row);
  const noOwner = reads.filter((row) => row.read === "no owner").map(({ read, owner, ...row }) => row);
  const value = {
    ok: true,
    address: wallet,
    chainId: 57073,
    checked: reads.length,
    matches,
    unread,
    noOwner,
    citations: [{ source: rpcUrl, method: "eth_call owner()", chainId: "57073" }],
  };
  ownerCache.set(key, { at: Date.now(), value });
  return value;
}

export async function scanAddress({ address, rpcUrl }) {
  if (!ADDR.test(String(address || ""))) {
    return { ok: false, found: false, error: "address invalid" };
  }
  const lower = address.toLowerCase();
  for (const protocol of loadProtocols()) {
    const hit = (protocol.contracts || []).find((c) => c.address.toLowerCase() === lower);
    if (hit) {
      const read = await readProtocol(protocol.slug, { rpcUrl });
      let launch = null;
      try {
        const coin = await readHookitCoin({ rpcUrl, address });
        if (coin.ok && coin.coin) {
          launch = {
            address: coin.coin.address,
            name: coin.coin.name,
            ticker: coin.coin.ticker,
            href: `/hookit/${coin.coin.address}`,
          };
        }
      } catch {
        launch = null;
      }
      return {
        ok: true,
        found: true,
        kind: "protocol",
        address,
        contractName: hit.name,
        protocol: read.protocol,
        href: `/project/${protocol.slug}`,
        launch,
        note: launch
          ? "this address is a catalogued contract. the same address is also on the hookit launches list. a coin is not a project page."
          : undefined,
      };
    }
  }

  const coin = await readHookitCoin({ rpcUrl, address });
  if (coin.ok && coin.coin) {
    return {
      ok: true,
      found: true,
      kind: "launch",
      address,
      coin: coin.coin,
      href: `/hookit/${coin.coin.address}`,
      note: "this address is a hookit coin. a coin is not a project page.",
    };
  }

  let bytes = 0;
  try {
    const code = await getCode(rpcUrl, address);
    if (code === null) return { ok: false, found: false, address, error: "rpc did not answer", read: "unread" };
    bytes = codeBytes(code);
  } catch {
    return { ok: false, found: false, address, error: "rpc did not answer", read: "unread" };
  }
  if (bytes > 0) {
    return {
      ok: true,
      found: false,
      kind: "unindexed",
      address,
      bytes,
      note: "this contract is live on ink and is not in the winkpedia catalog.",
    };
  }
  return {
    ok: true,
    found: false,
    kind: "not-a-contract",
    address,
    bytes: 0,
    note: "this address has no bytecode on ink.",
  };
}

async function refreshOverview(rpcUrl) {
  const protocols = await listProtocols({ rpcUrl, wait: true });
  const [ships, collisions] = await Promise.all([
    listShips({ rpcUrl, limit: 40, wait: true }),
    listCollisions({ q: "hookit", rpcUrl, limit: 6, wait: true }),
  ]);
  const listed = listListed();
  let launches = null;
  let launchError = null;
  try {
    const list = await listHookitCoins({ limit: 1, wait: true });
    launches = list.total ?? null;
  } catch (e) {
    launchError = e.message;
  }
  const value = {
    ok: true,
    chainId: 57073,
    protocols: protocols.total,
    launches,
    launchError,
    ships: ships.total,
    shipUnread: ships.unread,
    latestShips: latestPerProject(ships.ships).slice(0, 6),
    listed: listed.total,
    listedCatalogued: listed.catalogued,
    listedUncatalogued: listed.uncatalogued,
    listedSource: listed.source,
    uncataloguedApps: listed.apps.filter((app) => !app.catalogued).slice(0, 12),
    collision: collisions,
    protocolRecords: protocols.protocols.map((p) => ({
      slug: p.slug,
      name: p.name,
      primary: p.primary,
      activity: p.activity,
      lastShip: p.lastShip,
      example: Boolean(p.example),
      contractsLive: p.contractsLive,
      contractsTotal: p.contractsTotal,
    })),
  };
  overviewCache = { at: Date.now(), value };
  writeRuntime("overview.json", value);
  return value;
}

export async function catalogOverview({ rpcUrl }) {
  if (Date.now() - overviewCache.at < 30_000 && overviewCache.value) return overviewCache.value;
  if (!overviewInflight) {
    const pending = refreshOverview(rpcUrl).finally(() => {
      overviewInflight = null;
    });
    pending.catch(() => {});
    overviewInflight = pending;
  }
  if (overviewCache.value) return overviewCache.value;
  return overviewInflight;
}

export async function answerFromCatalog(question, { rpcUrl }) {
  const q = String(question || "").trim();
  const lower = q.toLowerCase();
  const address = (q.match(/0x[a-fA-F0-9]{40}/) || [])[0] || null;
  if (address) {
    const scan = await scanAddress({ address, rpcUrl });
    return { ok: scan.ok, scan, citations: [{ source: rpcUrl, method: "eth_getCode", chainId: "57073" }] };
  }
  if (/\b(who is building|who shipped|builders?|building on ink|siapa yang build|projects? on ink|what projects|builder record)\b/.test(lower)) {
    const overview = await catalogOverview({ rpcUrl });
    return { ok: true, overview, citations: [{ source: "winkpedia-catalog", method: "catalog" }] };
  }
  const protocols = loadProtocols();
  const hit = protocols.find((p) => {
    if (p.slug === "ink") {
      return /\b(ink contracts|system contracts|weth9?|l2 standard bridge|permit2|multicall3)\b/i.test(q);
    }
    return new RegExp(`\\b${p.slug}\\b|\\b${p.name}\\b`, "i").test(q);
  });
  if (hit) {
    const read = await readProtocol(hit.slug, { rpcUrl });
    let launches = null;
    if (hit.slug === "hookit") {
      try {
        const list = await listHookitCoins({ limit: 1 });
        launches = list.total ?? null;
      } catch {
        launches = null;
      }
    }
    return {
      ok: read.ok,
      protocol: read.protocol,
      launches,
      citations: [
        { source: hit.docs, method: "docs" },
        { source: hit.site, method: "site" },
        { source: rpcUrl, method: "eth_getCode", chainId: "57073" },
        ...(hit.slug === "hookit" ? [{ source: "https://www.hookit.fun/api/launches", method: "hookit-api" }] : []),
      ],
    };
  }
  if (/\btydro\b|\bnado\b/.test(lower) === false && /\b(catalog|explore|scan)\b/.test(lower)) {
    const overview = await catalogOverview({ rpcUrl });
    return { ok: true, overview, citations: [{ source: "winkpedia-catalog", method: "catalog" }] };
  }
  return { ok: false, skipped: true };
}
