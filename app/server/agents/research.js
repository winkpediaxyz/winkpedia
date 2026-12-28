import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { classify, jobList } from "./intent.js";

const STOP = new Set([
  "what", "the", "how", "does", "and", "for", "with", "from", "that", "this",
  "apa", "itu", "yang", "dari", "untuk", "adalah", "sekarang", "apakah",
  "bagaimana", "please", "about", "tell", "give", "your",
]);

const LIVE_INTENTS = new Set(["tx", "contract", "balance", "latest-block", "chain-status", "hookit-coin", "scan"]);
const TOPIC_INTENTS = new Set(["identity", "chain-id", "gas", "rpc", "explorer", "wallet", "sepolia", "faucet", "bridge", "develop", "product", "hookit"]);

export function loadKb(dir) {
  let files = [];
  try { files = readdirSync(dir).filter((f) => f.endsWith(".json")); } catch { return []; }
  return files.map((f) => {
    try { return { file: f, ...JSON.parse(readFileSync(join(dir, f), "utf8")) }; }
    catch { return null; }
  }).filter((e) => e && e.slug && e.title && Array.isArray(e.facts));
}

function tokens(text) {
  return String(text || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

function tokenSet(text) {
  return new Set(tokens(text));
}

function isTestnetFact(fact) {
  return fact.topic === "sepolia" || fact.topic === "faucet";
}

function citeFacts(facts) {
  const seen = new Set();
  const citations = [];
  for (const f of facts) {
    if (!f.source) continue;
    const key = `${f.source}|kb|${f.slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    citations.push({ source: f.source, method: "kb", slug: f.slug });
  }
  return citations;
}

function pack(entries, facts) {
  return { ok: true, data: { entries, facts }, citations: citeFacts(facts) };
}

function emptyNote() {
  return {
    ok: true,
    data: { entries: [], facts: [], note: `no cited knowledge base entry for this question. ask ${jobList()}.` },
    citations: [],
  };
}

function factsForTopic(kb, topic, wantsTestnet) {
  const facts = [];
  const entries = [];
  for (const e of kb) {
    const picked = (e.facts || []).filter((f) => {
      if (f.topic !== topic) return false;
      if (!wantsTestnet && isTestnetFact(f) && topic !== "sepolia" && topic !== "faucet") return false;
      return true;
    });
    if (!picked.length) continue;
    entries.push({ slug: e.slug, title: e.title, summary: e.summary, facts: picked });
    for (const f of picked) facts.push({ ...f, slug: e.slug, title: e.title });
  }
  return { entries, facts };
}

export function runResearchTask(task, { kbDir } = {}) {
  if (!task || !task.query || !task.query.trim()) return { ok: false, error: "query kosong", code: "BAD_INPUT" };
  const kb = loadKb(kbDir);
  if (kb.length === 0) return { ok: false, error: "KB kosong — fail-closed", code: "KB_EMPTY" };

  const intent = task.intent || classify(task.query).name;
  if (LIVE_INTENTS.has(intent)) {
    return { ok: true, data: { entries: [], facts: [] }, citations: [] };
  }

  if (TOPIC_INTENTS.has(intent)) {
    const topic = intent === "product" ? "product" : intent;
    let { entries, facts } = factsForTopic(kb, topic, intent === "sepolia" || intent === "faucet");
    if (intent === "product" && !/pipeline|backtest|orchestrator|synthesizer/.test(task.query.toLowerCase())) {
      facts = facts.filter((f) => f.slug === "winkpedia");
      entries = entries.filter((e) => e.slug === "winkpedia").map((e) => ({ ...e, facts: (e.facts || []).filter((f) => facts.some((x) => x.text === f.text)) }));
    }
    if (facts.length) return pack(entries, facts);
    return emptyNote();
  }

  const terms = tokens(task.query);
  if (terms.length === 0) return emptyNote();

  const scored = kb.map((e) => {
    const hay = tokenSet([e.title, e.summary || "", ...(e.tags || []), ...(e.facts || []).map((f) => f.text)].join(" "));
    const hits = terms.filter((t) => hay.has(t));
    const topic = tokenSet([e.title, ...(e.tags || [])].join(" "));
    const topicHits = terms.filter((t) => topic.has(t)).length;
    return { e, score: hits.length + topicHits, topicHits };
  }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score);

  if (scored.length === 0) return emptyNote();

  const best = scored[0];
  const detail = terms.filter((t) => !tokenSet([best.e.title, ...(best.e.tags || [])].join(" ")).has(t));
  const pool = (best.e.facts || []).filter((f) => classify(task.query).wantsTestnet || !isTestnetFact(f));
  const matched = detail.length ? pool.filter((f) => detail.some((t) => tokenSet(f.text).has(t))) : [];
  if (!matched.length) return emptyNote();

  const facts = matched.map((f) => ({ ...f, slug: best.e.slug, title: best.e.title }));
  return pack([{ slug: best.e.slug, title: best.e.title, summary: best.e.summary, facts: matched }], facts);
}
