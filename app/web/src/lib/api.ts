function apiBase() {
  if (typeof window === "undefined") {
    return process.env.API_INTERNAL || process.env.NEXT_PUBLIC_API || "http://127.0.0.1:8787";
  }
  return process.env.NEXT_PUBLIC_API || "http://127.0.0.1:8787";
}

export const API = apiBase();

const READ_TIMEOUT_MS = 12000;
const QUERY_TIMEOUT_MS = 35000;

function apiFetch(path: string, init: RequestInit = {}, timeout = READ_TIMEOUT_MS) {
  const headers = new Headers(init.headers);
  headers.set("connection", "close");
  return fetch(`${apiBase()}${path}`, {
    ...init,
    headers,
    cache: init.cache ?? "no-store",
    signal: init.signal ?? AbortSignal.timeout(timeout),
  });
}

export type Citation = { source: string; method?: string; slug?: string; chainId?: string };
export type TraceStep = { agent: string; kind?: string; ok: boolean; detail: string };
export type QueryResult = {
  ok: boolean;
  verified?: boolean;
  partial?: boolean;
  answer?: string;
  unverified?: { kind: string; error: string }[];
  citations?: Citation[];
  error?: string;
  plan?: { tasks: { agent: string; kind?: string; query?: string }[] };
  trace?: TraceStep[];
};
export type PageMeta = { slug: string; title: string; tag?: string; summary?: string; updatedAt?: string };
export type ResearchPage = PageMeta & { sections?: { heading: string; body: string }[]; sources?: string[] };
export type ChainStatus = { ok: boolean; verified?: boolean; chainId?: string; blockNumber?: string; error?: string };
export type HookitContract = { address: string; bytes: number; live: boolean };
export type HookitStatus = {
  ok: boolean;
  verified?: boolean;
  chainId?: string | null;
  hkt?: { address: string; name: string | null; symbol: string | null; decimals: number | null; totalSupply: string | null };
  contracts?: { hkt: HookitContract; factory: HookitContract; router: HookitContract; hook: HookitContract };
  pools?: number | null;
  poolsSource?: string;
  error?: string | null;
  poolsError?: string | null;
};
export type HookitCoin = {
  address: string;
  name: string | null;
  ticker: string | null;
  quoteAsset: string | null;
  factory: string | null;
  launchId: number | null;
  poolId: string | null;
  hooksAddress: string | null;
  creator: string | null;
  launchedAt: number | null;
  rail: string | null;
  hookType: string | null;
  modules: string[];
  marketCap: number | null;
  volume24h: number | null;
  trades24h: number | null;
  hookitUrl: string;
  source: string;
  chain?: {
    live: boolean;
    bytes: number;
    name: string | null;
    symbol: string | null;
    decimals: number | null;
    launchId: number | null;
  };
};
export type HookitCoinList = {
  ok: boolean;
  verified?: boolean;
  total?: number;
  matched?: number;
  coins: HookitCoin[];
  source?: string;
  error?: string;
};
export type HookitCoinRead = {
  ok: boolean;
  verified?: boolean;
  coin?: HookitCoin;
  source?: string;
  error?: string | null;
};
export type CatalogShip = {
  protocol: string;
  name: string;
  title: string;
  at: string | null;
  source: string;
  repo: string;
  kind?: string;
};
export type CatalogContract = { name: string; address: string; live?: boolean; bytes?: number; read?: string };
export type CatalogProtocol = {
  slug: string;
  kind: string;
  name: string;
  summary: string;
  site: string;
  docs: string;
  listedOn?: string;
  primary: string;
  contracts: CatalogContract[];
  notes?: string[];
  contractsLive?: number;
  contractsTotal?: number;
  lastShip?: CatalogShip | null;
  ships?: CatalogShip[];
  shipUnread?: { repo: string; error: string }[];
  example?: boolean;
  activity?: string;
};
export type CatalogOverview = {
  ok: boolean;
  chainId?: number;
  protocols?: number;
  launches?: number | null;
  launchError?: string | null;
  ships?: number;
  shipUnread?: { protocol: string; repo: string; error: string }[];
  latestShips?: CatalogShip[];
  listed?: number;
  listedCatalogued?: number;
  listedUncatalogued?: number;
  listedSource?: string;
  uncataloguedApps?: { name: string; slug: string | null; catalogued: boolean }[];
  collision?: CatalogCollision;
  protocolRecords?: {
    slug: string;
    name: string;
    primary: string;
    activity: string;
    lastShip: CatalogShip | null;
    example?: boolean;
    contractsLive: number;
    contractsTotal: number;
  }[];
  error?: string;
};
export type CatalogSearch = {
  ok: boolean;
  q?: string;
  protocols: { kind: string; slug: string; name: string; primary: string; href: string }[];
  launches: {
    kind: string;
    address: string;
    name: string | null;
    ticker: string | null;
    quoteAsset: string | null;
    factory: string | null;
    launchId: number | null;
    launchedAt: number | null;
    href: string;
    source: string;
  }[];
  listed?: { kind: string; name: string; slug: string | null; catalogued: boolean; href: string | null; source: string }[];
  launchTotal?: number;
  launchError?: string | null;
  collision?: boolean;
  note?: string;
  error?: string;
};
export type CatalogCollision = {
  ok: boolean;
  q?: string;
  collision?: boolean;
  protocols: { kind: string; slug: string; name: string; primary: string; href: string }[];
  launches: CatalogSearch["launches"];
  launchTotal?: number;
  note?: string;
  error?: string;
};
export type CatalogListed = {
  ok: boolean;
  source?: string;
  retrievedAt?: string | null;
  note?: string;
  total?: number;
  catalogued?: number;
  uncatalogued?: number;
  apps: { name: string; slug: string | null; catalogued: boolean }[];
  error?: string;
};
export type CatalogScan = {
  ok: boolean;
  found?: boolean;
  kind?: string;
  address?: string;
  contractName?: string;
  protocol?: CatalogProtocol;
  coin?: HookitCoin;
  href?: string;
  launch?: { address: string; name: string | null; ticker: string | null; href: string } | null;
  bytes?: number;
  note?: string;
  error?: string;
  read?: string;
};

async function readJson<T>(r: Response): Promise<T> {
  const text = await r.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("backend returned an unreadable answer");
  }
}

export async function getChainStatus(): Promise<ChainStatus> {
  try {
    const r = await apiFetch("/api/chain/status");
    return await readJson<ChainStatus>(r);
  } catch {
    return { ok: false, error: "backend offline" };
  }
}

export async function getHookitStatus(): Promise<HookitStatus> {
  try {
    const r = await apiFetch("/api/hookit/status");
    return await readJson<HookitStatus>(r);
  } catch {
    return { ok: false, verified: false, error: "backend offline" };
  }
}

export async function getHookitCoins(q = "", limit = 40): Promise<HookitCoinList> {
  try {
    const params = new URLSearchParams({ limit: String(limit) });
    if (q) params.set("q", q);
    const r = await apiFetch(`/api/hookit/coins?${params}`);
    const j = await readJson<HookitCoinList>(r);
    return { ...j, coins: Array.isArray(j.coins) ? j.coins : [] };
  } catch {
    return { ok: false, verified: false, coins: [], error: "backend offline" };
  }
}

export async function getHookitCoin(address: string): Promise<HookitCoinRead> {
  try {
    const r = await apiFetch(`/api/hookit/coins/${address}`);
    return await readJson<HookitCoinRead>(r);
  } catch {
    return { ok: false, verified: false, error: "backend offline" };
  }
}

export async function getPages(): Promise<PageMeta[]> {
  try {
    const r = await apiFetch("/api/pages");
    const j = await readJson<{ ok?: boolean; pages?: PageMeta[] }>(r);
    return j.ok && Array.isArray(j.pages) ? j.pages : [];
  } catch {
    return [];
  }
}

export async function getPage(
  slug: string,
): Promise<{ page: ResearchPage | null; missing: boolean; error?: string }> {
  try {
    const r = await apiFetch(`/api/pages/${slug}`);
    if (r.status === 404) return { page: null, missing: true };
    const j = await readJson<{ ok?: boolean; page?: ResearchPage; error?: string }>(r);
    if (j.ok && j.page) return { page: j.page, missing: false };
    return { page: null, missing: false, error: j.error ?? "backend offline" };
  } catch {
    return { page: null, missing: false, error: "backend offline" };
  }
}

export async function getCatalog(): Promise<CatalogOverview> {
  try {
    const r = await apiFetch("/api/catalog");
    return await readJson<CatalogOverview>(r);
  } catch {
    return { ok: false, error: "backend offline" };
  }
}

export async function getProtocols(): Promise<{ ok: boolean; protocols: CatalogProtocol[]; error?: string }> {
  try {
    const r = await apiFetch("/api/catalog/protocols");
    const j = await readJson<{ ok?: boolean; protocols?: CatalogProtocol[]; error?: string }>(r);
    return { ok: Boolean(j.ok), protocols: Array.isArray(j.protocols) ? j.protocols : [], error: j.error };
  } catch {
    return { ok: false, protocols: [], error: "backend offline" };
  }
}

export async function getProtocol(
  slug: string,
): Promise<{ protocol: CatalogProtocol | null; missing: boolean; error?: string }> {
  try {
    const r = await apiFetch(`/api/catalog/protocols/${slug}`);
    if (r.status === 404) return { protocol: null, missing: true };
    const j = await readJson<{ ok?: boolean; protocol?: CatalogProtocol; error?: string }>(r);
    if (j.ok && j.protocol) return { protocol: j.protocol, missing: false };
    return { protocol: null, missing: false, error: j.error ?? "backend offline" };
  } catch {
    return { protocol: null, missing: false, error: "backend offline" };
  }
}

export async function getShips(limit = 20): Promise<{ ok: boolean; ships: CatalogShip[]; error?: string }> {
  try {
    const r = await apiFetch(`/api/catalog/ships?limit=${limit}`);
    const j = await readJson<{ ok?: boolean; ships?: CatalogShip[]; error?: string }>(r);
    return { ok: Boolean(j.ok), ships: Array.isArray(j.ships) ? j.ships : [], error: j.error };
  } catch {
    return { ok: false, ships: [], error: "backend offline" };
  }
}

export async function searchCatalog(q = "", limit = 20): Promise<CatalogSearch> {
  try {
    const params = new URLSearchParams({ limit: String(limit) });
    if (q) params.set("q", q);
    const r = await apiFetch(`/api/catalog/search?${params}`);
    const j = await readJson<CatalogSearch>(r);
    return {
      ...j,
      protocols: Array.isArray(j.protocols) ? j.protocols : [],
      launches: Array.isArray(j.launches) ? j.launches : [],
      listed: Array.isArray(j.listed) ? j.listed : [],
    };
  } catch {
    return { ok: false, protocols: [], launches: [], listed: [], error: "backend offline" };
  }
}

export async function getListed(): Promise<CatalogListed> {
  try {
    const r = await apiFetch("/api/catalog/listed");
    const j = await readJson<CatalogListed>(r);
    return { ...j, apps: Array.isArray(j.apps) ? j.apps : [] };
  } catch {
    return { ok: false, apps: [], error: "backend offline" };
  }
}

export async function getCollisions(q = "tydro", limit = 8): Promise<CatalogCollision> {
  try {
    const params = new URLSearchParams({ q, limit: String(limit) });
    const r = await apiFetch(`/api/catalog/collisions?${params}`);
    const j = await readJson<CatalogCollision>(r);
    return {
      ...j,
      protocols: Array.isArray(j.protocols) ? j.protocols : [],
      launches: Array.isArray(j.launches) ? j.launches : [],
    };
  } catch {
    return { ok: false, protocols: [], launches: [], error: "backend offline" };
  }
}

export type OwnerMatch = {
  slug: string;
  name: string;
  contract: string;
  contractName: string;
  owner: string;
};
export type OwnerUnread = { slug: string; name: string; contract: string; contractName: string };
export type OwnerCheckResult = {
  ok: boolean;
  address?: string;
  chainId?: number;
  checked?: number;
  matches?: OwnerMatch[];
  unread?: OwnerUnread[];
  noOwner?: OwnerUnread[];
  error?: string;
};

export async function getOwnerCheck(address: string): Promise<OwnerCheckResult> {
  try {
    const r = await apiFetch(`/api/catalog/owner/${address}`);
    const j = await readJson<OwnerCheckResult>(r);
    return {
      ...j,
      matches: Array.isArray(j.matches) ? j.matches : [],
      unread: Array.isArray(j.unread) ? j.unread : [],
      noOwner: Array.isArray(j.noOwner) ? j.noOwner : [],
    };
  } catch {
    return { ok: false, matches: [], unread: [], error: "backend offline" };
  }
}

export async function scanCatalog(address: string): Promise<CatalogScan> {
  try {
    const r = await apiFetch(`/api/catalog/scan/${address}`);
    return await readJson<CatalogScan>(r);
  } catch {
    return { ok: false, error: "backend offline" };
  }
}

export async function ask(question: string): Promise<QueryResult> {
  const r = await apiFetch("/api/query", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question }),
  }, QUERY_TIMEOUT_MS);
  return await readJson<QueryResult>(r);
}
