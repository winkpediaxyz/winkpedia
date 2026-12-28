import { runOnchainTask } from "./onchain.js";
import { runResearchTask } from "./research.js";
import { synthesize } from "./synthesize.js";
import { classify } from "./intent.js";
import { readHookitCoin } from "../hookit.js";
import { answerFromCatalog } from "../catalog.js";

export function decompose(question) {
  const q = (question || "").trim();
  if (!q) return { ok: false, error: "pertanyaan kosong", code: "BAD_INPUT" };
  const intent = classify(q);
  const tasks = [];
  if (intent.name === "tx") tasks.push({ agent: "onchain", kind: "tx", hash: intent.hash });
  if (intent.name === "contract") tasks.push({ agent: "onchain", kind: "contract-check", address: intent.address });
  if (intent.name === "balance") tasks.push({ agent: "onchain", kind: "balance", address: intent.address });
  if (intent.name === "chain-status" || intent.name === "chain-id") tasks.push({ agent: "onchain", kind: "chain-status" });
  if (intent.name === "latest-block") tasks.push({ agent: "onchain", kind: "latest-block" });
  if (intent.name === "hookit-coin") tasks.push({ agent: "hookit", kind: "coin", address: intent.address });
  if (intent.address) tasks.push({ agent: "catalog", kind: "scan", query: q });
  else tasks.push({ agent: "catalog", kind: "lookup", query: q });
  tasks.push({ agent: "research", query: q, intent: intent.name });
  return { ok: true, tasks, intent: intent.name };
}

function traceLine(result) {
  if (!result.ok) return result.error || "failed";
  if (result.task.agent === "research") {
    const n = result.data?.facts?.length || 0;
    return n ? `${n} cited facts from the knowledge base` : (result.data?.note || "no cited knowledge base entry");
  }
  if (result.task.kind === "chain-status") return `${result.data.verified ? "ink live" : "ink mismatch"}, block ${result.data.blockNumber}`;
  if (result.task.kind === "balance") return `${result.data.wei} wei`;
  if (result.task.kind === "contract-check") return result.data.isContract ? `contract, ${result.data.codeBytes} bytes` : "not a contract";
  if (result.task.kind === "latest-block") return `block ${result.data.number}`;
  if (result.task.kind === "tx") return `${result.data.from} to ${result.data.to}`;
  if (result.task.kind === "coin") {
    const coin = result.data?.coin;
    return coin ? `${coin.ticker || "coin"} ${coin.address}` : (result.error || "hookit coin unread");
  }
  if (result.task.agent === "catalog") {
    if (result.data?.skipped) return "no catalog match";
    if (result.data?.protocol) return `${result.data.protocol.name} project`;
    if (result.data?.overview) return `${result.data.overview.protocols} projects`;
    if (result.data?.scan) return result.data.scan.kind || "scan";
    return result.error || "catalog unread";
  }
  return "done";
}

async function runCatalogTask(task, ctx) {
  if (ctx.offline?.catalog) {
    return { ok: true, data: ctx.offline.catalog, citations: [{ source: "offline-fixture", method: "catalog" }] };
  }
  if (ctx.offline) return { ok: true, data: { skipped: true }, citations: [] };
  const out = await answerFromCatalog(task.query, { rpcUrl: ctx.rpcUrl });
  if (out.skipped) return { ok: true, data: { skipped: true }, citations: [] };
  if (!out.ok) return { ok: false, error: out.error || "catalog unread", citations: out.citations || [] };
  return { ok: true, data: out, citations: out.citations || [] };
}

async function runHookitTask(task, ctx) {
  const out = await readHookitCoin({ rpcUrl: ctx.rpcUrl, address: task.address, offline: ctx.offline });
  if (!out.ok) return { ok: false, error: out.error, citations: [] };
  return {
    ok: true,
    data: out,
    citations: [
      { source: out.source, method: "hookit-api" },
      { source: ctx.rpcUrl || "ink-rpc", method: "eth_call", chainId: "57073" },
    ],
  };
}

export async function runPipeline(question, ctx = {}) {
  const plan = decompose(question);
  if (!plan.ok) return { ok: false, error: plan.error, code: plan.code };
  const results = [];
  const queue = [...plan.tasks];
  const workers = Array.from({ length: Math.min(3, queue.length) }, async () => {
    while (queue.length) {
      const t = queue.shift();
      const out = t.agent === "onchain" ? await runOnchainTask(t, ctx) : t.agent === "hookit" ? await runHookitTask(t, ctx) : t.agent === "catalog" ? await runCatalogTask(t, ctx) : runResearchTask(t, ctx);
      results.push({ task: t, ...out });
    }
  });
  await Promise.all(workers);
  const synth = synthesize(question, plan.tasks, results);
  const trace = [
    { agent: "orchestrator", ok: true, detail: `${plan.tasks.length} tasks` },
    ...results.map((r) => ({
      agent: r.task.agent,
      kind: r.task.kind || "research",
      ok: r.ok,
      detail: traceLine(r),
    })),
    { agent: "synthesizer", ok: synth.ok, detail: synth.ok ? (synth.verified ? "cited answer" : "answer names a missing source") : synth.error },
  ];
  return { ...synth, plan: { tasks: plan.tasks }, trace };
}
