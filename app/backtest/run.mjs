import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { runPipeline } from "../server/agents/orchestrator.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const FIX = join(HERE, "fixtures");
const KB_DIR = process.env.KB_DIR || join(HERE, "..", "data", "kb");

const files = readdirSync(FIX).filter((f) => f.endsWith(".json"));
if (files.length === 0) { console.error("FAIL: 0 fixture — fail-closed"); process.exit(1); }

let passed = 0, checks = 0, checksOk = 0;
const rows = [];
for (const f of files.sort()) {
  const fx = JSON.parse(readFileSync(join(FIX, f), "utf8"));
  const ctx = { rpcUrl: "backtest://offline", expectedChainId: BigInt(fx.expectedChainId ?? 57073), kbDir: fx.kbDir ? join(HERE, fx.kbDir) : KB_DIR, offline: fx.offline || {} };
  const out = await runPipeline(fx.question, ctx);
  const row = { fixture: f, checks: [] };
  const expect = fx.expect || {};
  const push = (name, cond) => { row.checks.push({ name, pass: !!cond }); checks++; if (cond) checksOk++; };
  push("ok", out.ok === (expect.ok ?? true));
  if (expect.answerIncludes) for (const s of expect.answerIncludes) push(`answer~${s}`, (out.answer || "").includes(s));
  if (expect.answerExcludes) for (const s of expect.answerExcludes) push(`!answer~${s}`, !(out.answer || "").includes(s));
  if (expect.verified !== undefined) push("verified", out.verified === expect.verified);
  if (expect.minCitations !== undefined) push(`citations>=${expect.minCitations}`, (out.citations || []).length >= expect.minCitations);
  if (row.checks.every((c) => c.pass)) passed++;
  rows.push(row);
}
const rate = checks ? checksOk / checks : 0;
for (const r of rows) console.log(`${r.checks.every((c) => c.pass) ? "PASS" : "FAIL"} ${r.fixture} (${r.checks.filter((c) => c.pass).length}/${r.checks.length})` +
  (r.checks.some((c) => !c.pass) ? " <- " + r.checks.filter((c) => !c.pass).map((c) => c.name).join(", ") : ""));
console.log(`\nfixtures: ${passed}/${files.length} | checks: ${checksOk}/${checks} | rate=${rate.toFixed(3)} | threshold=1.000 (semua assertion = correctness-critical)`);
process.exit(rate === 1 ? 0 : 1);
