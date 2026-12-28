import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const child = spawn(process.execPath, [join(HERE, "server.js")], { stdio: ["pipe", "pipe", "inherit"] });

let buf = Buffer.alloc(0);
const pending = new Map();
let nextId = 1;

child.stdout.on("data", (chunk) => {
  buf = Buffer.concat([buf, chunk]);
  while (true) {
    const headerEnd = buf.indexOf("\r\n\r\n");
    if (headerEnd === -1) break;
    const header = buf.slice(0, headerEnd).toString();
    const match = header.match(/Content-Length:\s*(\d+)/i);
    const len = Number(match[1]);
    const start = headerEnd + 4;
    if (buf.length < start + len) break;
    const msg = JSON.parse(buf.slice(start, start + len).toString());
    buf = buf.slice(start + len);
    const wait = pending.get(msg.id);
    if (wait) {
      pending.delete(msg.id);
      wait(msg);
    }
  }
});

function rpc(method, params) {
  const id = nextId++;
  const body = JSON.stringify({ jsonrpc: "2.0", id, method, params });
  child.stdin.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`timeout ${method}`)), 60000);
    pending.set(id, (msg) => {
      clearTimeout(t);
      resolve(msg);
    });
  });
}

try {
  child.stdin.write("not-json\n");
  const init = await rpc("initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "selfcheck", version: "0" } });
  if (init.result?.serverInfo?.name !== "winkpedia") throw new Error("initialize failed");
  const listed = await rpc("tools/list", {});
  const names = (listed.result?.tools || []).map((t) => t.name);
  for (const need of ["winkpedia_ask", "winkpedia_chain_status", "winkpedia_pages", "winkpedia_page", "winkpedia_hookit_coins", "winkpedia_hookit_coin", "winkpedia_catalog", "winkpedia_protocols", "winkpedia_protocol", "winkpedia_record", "winkpedia_ships", "winkpedia_search", "winkpedia_scan", "winkpedia_owner", "winkpedia_listed", "winkpedia_collisions"]) {
    if (!names.includes(need)) throw new Error(`missing tool ${need}`);
  }
  const empty = await rpc("tools/call", { name: "winkpedia_ask", arguments: { question: "   " } });
  const emptyBody = JSON.parse(empty.result.content[0].text);
  if (emptyBody.ok !== false) throw new Error("empty ask should fail closed");
  const pages = await rpc("tools/call", { name: "winkpedia_pages", arguments: {} });
  const pageBody = JSON.parse(pages.result.content[0].text);
  if (!pageBody.ok || !Array.isArray(pageBody.pages) || pageBody.pages.length < 1) throw new Error("pages missing");
  const ask = await rpc("tools/call", { name: "winkpedia_ask", arguments: { question: "status chain ink" } });
  const askBody = JSON.parse(ask.result.content[0].text);
  if (!askBody.ok || !/ink live|block/i.test(String(askBody.answer || ""))) throw new Error("ask did not return live ink status");
  if (!Array.isArray(askBody.trace) || askBody.trace.length < 3) throw new Error("ask missing trace");
  const catalog = await rpc("tools/call", { name: "winkpedia_catalog", arguments: {} });
  const catalogBody = JSON.parse(catalog.result.content[0].text);
  if (!catalogBody.ok || catalogBody.protocols < 8) throw new Error("catalog missing");
  const listedApps = await rpc("tools/call", { name: "winkpedia_listed", arguments: {} });
  const listedBody = JSON.parse(listedApps.result.content[0].text);
  const listedFile = JSON.parse(readFileSync(join(HERE, "..", "data", "catalog", "listed.json"), "utf8"));
  const listedCatalogued = listedFile.apps.filter((app) => app.catalogued).length;
  const listedUncatalogued = listedFile.apps.filter((app) => !app.catalogued).length;
  if (!listedBody.ok || listedBody.total !== listedFile.apps.length) throw new Error("listed apps missing");
  if (listedBody.catalogued !== listedCatalogued || listedBody.uncatalogued !== listedUncatalogued) {
    throw new Error("listed catalogued count drifted from listed.json");
  }
  if (catalogBody.listed !== listedFile.apps.length || catalogBody.listedUncatalogued !== listedUncatalogued) {
    throw new Error("catalog listed count drifted from listed.json");
  }
  const scan = await rpc("tools/call", { name: "winkpedia_scan", arguments: { address: "0x2816cf15F6d2A220E789aA011D5EE4eB6c47FEbA" } });
  const scanBody = JSON.parse(scan.result.content[0].text);
  if (scanBody.kind !== "protocol") throw new Error("scan did not identify tydro pool");
  const record = await rpc("tools/call", { name: "winkpedia_record", arguments: { address: "0x8098eD381d8145682618Eb2de779dB0d06d4050a", chain: "57073" } });
  const recordBody = JSON.parse(record.result.content[0].text);
  if (!recordBody.ok || recordBody.kind !== "protocol" || recordBody.slug !== "hookit") throw new Error("record did not return the hookit builder record");
  if (!recordBody.activity || recordBody.contractsLive === undefined) throw new Error("record missing activity or contracts live");
  console.log("mcp selfcheck: PASS");
  child.kill();
  process.exit(0);
} catch (e) {
  console.error("mcp selfcheck: FAIL", e.message);
  child.kill();
  process.exit(1);
}
