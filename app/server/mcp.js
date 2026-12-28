import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { runPipeline } from "./agents/orchestrator.js";
import { chainId, blockNumber } from "./rpc.js";
import { listHookitCoins, readHookitCoin } from "./hookit.js";
import { catalogOverview, listCollisions, listListed, listProtocols, listShips, readOwners, readProtocol, scanAddress, searchCatalog } from "./catalog.js";
import { readRecord } from "./record.js";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const KB_DIR = process.env.KB_DIR || join(ROOT, "data", "kb");
const RPC_URL = process.env.INK_RPC || "https://rpc-gel.inkonchain.com";
const EXPECTED_CHAIN_ID = BigInt(process.env.INK_CHAIN_ID || "57073");
const PAGES = process.env.PAGES_DIR || join(ROOT, "data", "pages");

export const TOOLS = [
  {
    name: "winkpedia_ask",
    description: "Ask the winkpedia pipeline. Returns a cited answer, or says the fact could not be confirmed.",
    inputSchema: {
      type: "object",
      properties: { question: { type: "string", description: "Question about Ink or winkpedia" } },
      required: ["question"],
    },
  },
  {
    name: "winkpedia_chain_status",
    description: "Read whether Ink is live, plus the latest block, from the public RPC.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "winkpedia_pages",
    description: "List published winkpedia research pages.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "winkpedia_page",
    description: "Read one published research page by slug.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "winkpedia_hookit_coins",
    description: "List live hookit coins from the public launches api.",
    inputSchema: {
      type: "object",
      properties: { q: { type: "string" }, limit: { type: "number" } },
    },
  },
  {
    name: "winkpedia_hookit_coin",
    description: "Read one hookit coin and check it on the public Ink rpc.",
    inputSchema: {
      type: "object",
      properties: { address: { type: "string" } },
      required: ["address"],
    },
  },
  {
    name: "winkpedia_catalog",
    description: "Read the public ink catalog overview: protocol records, launch count, and ships that were read.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "winkpedia_protocols",
    description: "List protocol records in the winkpedia catalog.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "winkpedia_protocol",
    description: "Read one protocol record by slug, with contracts checked on the public Ink rpc.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "winkpedia_record",
    description: "Read one ink builder record by contract. Returns activity, last ship, contracts live, and unread.",
    inputSchema: {
      type: "object",
      properties: { address: { type: "string" }, chain: { type: "string" } },
      required: ["address"],
    },
  },
  {
    name: "winkpedia_ships",
    description: "List ships the catalog actually read from public sources.",
    inputSchema: {
      type: "object",
      properties: { limit: { type: "number" } },
    },
  },
  {
    name: "winkpedia_search",
    description: "Search protocol records and hookit launch records. The two lists stay apart.",
    inputSchema: {
      type: "object",
      properties: { q: { type: "string" }, limit: { type: "number" } },
    },
  },
  {
    name: "winkpedia_scan",
    description: "Scan one Ink contract. Identity is the address, never the ticker.",
    inputSchema: {
      type: "object",
      properties: { address: { type: "string" } },
      required: ["address"],
    },
  },
  {
    name: "winkpedia_owner",
    description: "Read owner() on catalogued contracts for one wallet. A match is not a partnership stamp.",
    inputSchema: {
      type: "object",
      properties: { address: { type: "string" } },
      required: ["address"],
    },
  },
  {
    name: "winkpedia_listed",
    description: "List apps named on inkonchain.com/apps. A listing is not a catalog record.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "winkpedia_collisions",
    description: "Show a ticker that hits a protocol record and launch copies, kept apart.",
    inputSchema: {
      type: "object",
      properties: { q: { type: "string" }, limit: { type: "number" } },
    },
  },
];

function textResult(obj) {
  return { content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] };
}

async function chainStatus() {
  const [id, bn] = await Promise.all([chainId(RPC_URL).catch(() => null), blockNumber(RPC_URL).catch(() => null)]);
  if (id === null || bn === null) return { ok: false, verified: false, error: "rpc did not answer" };
  return { ok: true, verified: id === EXPECTED_CHAIN_ID, chainId: id.toString(), blockNumber: bn.toString() };
}

function listPages() {
  if (!existsSync(PAGES)) return [];
  return readdirSync(PAGES).filter((f) => f.endsWith(".json")).map((f) => {
    try {
      const p = JSON.parse(readFileSync(join(PAGES, f), "utf8"));
      return { slug: p.slug, title: p.title, tag: p.tag, summary: p.summary, updatedAt: p.updatedAt };
    } catch {
      return null;
    }
  }).filter(Boolean);
}

export async function callTool(name, args = {}) {
  if (name === "winkpedia_ask") {
    const q = String(args.question || "").trim();
    if (!q) return { ok: false, error: "question kosong — fail-closed", code: "BAD_INPUT" };
    return runPipeline(q, { rpcUrl: RPC_URL, expectedChainId: EXPECTED_CHAIN_ID, kbDir: KB_DIR });
  }
  if (name === "winkpedia_chain_status") return chainStatus();
  if (name === "winkpedia_pages") return { ok: true, pages: listPages() };
  if (name === "winkpedia_page") {
    const slug = String(args.slug || "");
    if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, error: "slug invalid" };
    const f = join(PAGES, `${slug}.json`);
    if (!existsSync(f)) return { ok: false, error: "page tidak ada" };
    try {
      return { ok: true, page: JSON.parse(readFileSync(f, "utf8")) };
    } catch {
      return { ok: false, error: "page unreadable" };
    }
  }
  if (name === "winkpedia_hookit_coins") {
    try {
      return await listHookitCoins({ q: args.q || "", limit: args.limit || 20 });
    } catch (e) {
      return { ok: false, verified: false, coins: [], error: e.message };
    }
  }
  if (name === "winkpedia_hookit_coin") {
    return readHookitCoin({ rpcUrl: RPC_URL, address: String(args.address || "") });
  }
  if (name === "winkpedia_catalog") return catalogOverview({ rpcUrl: RPC_URL });
  if (name === "winkpedia_protocols") return listProtocols({ rpcUrl: RPC_URL });
  if (name === "winkpedia_protocol") {
    const slug = String(args.slug || "");
    if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, error: "slug invalid" };
    return readProtocol(slug, { rpcUrl: RPC_URL });
  }
  if (name === "winkpedia_record") return readRecord({ address: String(args.address || ""), rpcUrl: RPC_URL, chain: args.chain });
  if (name === "winkpedia_ships") return listShips({ rpcUrl: RPC_URL, limit: args.limit || 20 });
  if (name === "winkpedia_search") return searchCatalog({ q: args.q || "", rpcUrl: RPC_URL, limit: args.limit || 20 });
  if (name === "winkpedia_scan") return scanAddress({ address: String(args.address || ""), rpcUrl: RPC_URL });
  if (name === "winkpedia_owner") return readOwners({ address: String(args.address || ""), rpcUrl: RPC_URL });
  if (name === "winkpedia_listed") return listListed();
  if (name === "winkpedia_collisions") return listCollisions({ q: args.q || "hookit", rpcUrl: RPC_URL, limit: args.limit || 8 });
  return { ok: false, error: `unknown tool: ${name}` };
}

export async function handleRpc(msg) {
  if (!msg || msg.jsonrpc !== "2.0") return { jsonrpc: "2.0", id: msg?.id ?? null, error: { code: -32600, message: "invalid request" } };
  if (msg.method === "notifications/initialized" || msg.method === "notifications/cancelled") return null;
  if (msg.id === undefined) return null;
  try {
    if (msg.method === "initialize") {
      return {
        jsonrpc: "2.0",
        id: msg.id,
        result: {
          protocolVersion: msg.params?.protocolVersion || "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "winkpedia", version: "0.1.0" },
        },
      };
    }
    if (msg.method === "ping") return { jsonrpc: "2.0", id: msg.id, result: {} };
    if (msg.method === "tools/list") return { jsonrpc: "2.0", id: msg.id, result: { tools: TOOLS } };
    if (msg.method === "tools/call") {
      const name = msg.params?.name;
      const args = msg.params?.arguments || {};
      const out = await callTool(name, args);
      return { jsonrpc: "2.0", id: msg.id, result: textResult(out) };
    }
    return { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: `method not found: ${msg.method}` } };
  } catch (e) {
    return { jsonrpc: "2.0", id: msg.id, error: { code: -32000, message: e.message } };
  }
}
