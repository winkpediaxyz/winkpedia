import { classify, jobList } from "./intent.js";

function uniqCitations(citations) {
  const seen = new Set();
  const out = [];
  for (const c of citations) {
    const key = `${c.source}|${c.method || ""}|${c.slug || ""}|${c.chainId || ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
  }
  return out;
}

function factTexts(research) {
  return (research?.data?.facts || []).map((f) => (f.text.endsWith(".") ? f.text : `${f.text}.`));
}

function liveLines(ok) {
  const parts = [];
  for (const r of ok) {
    if (r.task.kind === "chain-status") parts.push(r.data.verified ? `Ink live. block ${r.data.blockNumber}.` : `Ink mismatch. block ${r.data.blockNumber}.`);
    if (r.task.kind === "balance") parts.push(`Balance ${r.data.address}: ${r.data.wei} wei (${r.data.eth} ETH).`);
    if (r.task.kind === "contract-check") parts.push(`${r.data.address}: ${r.data.isContract ? `kontrak (${r.data.codeBytes} byte bytecode)` : "bukan kontrak (EOA / belum deploy)"}.`);
    if (r.task.kind === "latest-block") parts.push(`Latest block #${r.data.number}, ${r.data.txCount} tx, gasUsed ${r.data.gasUsed}.`);
    if (r.task.kind === "tx") parts.push(`Tx ${r.data.hash}: ${r.data.from} -> ${r.data.to}, value ${r.data.valueWei} wei, block ${r.data.blockNumber ?? "pending"}.`);
  }
  return parts;
}

export function synthesize(question, tasks, results) {
  const ok = results.filter((r) => r.ok && !r.data?.skipped);
  const bad = results.filter((r) => !r.ok);
  const citations = uniqCitations(ok.flatMap((r) => r.citations || []));
  if (ok.length === 0) {
    return { ok: false, code: "ALL_AGENTS_FAILED", error: `semua agen gagal: ${bad.map((b) => b.error).join("; ")}`, citations: [], verified: false };
  }

  const intent = classify(question).name;
  const research = ok.find((r) => r.task.agent === "research");
  const live = liveLines(ok);
  const facts = factTexts(research);
  const parts = [];

  const catalog = ok.find((r) => r.task.agent === "catalog" && r.data && !r.data.skipped);
  const hookit = ok.find((r) => r.task.agent === "hookit" && r.task.kind === "coin");
  if (intent === "chain-status" || intent === "chain-id") {
    if (facts.length) parts.push(...facts);
    if (live.length) parts.push(...live);
  } else if (intent === "hookit-coin" && hookit?.data?.coin) {
    const coin = hookit.data.coin;
    const chain = coin.chain || {};
    parts.push(`${coin.name || "unnamed"} (${coin.ticker || "no ticker"}) is a hookit coin on Ink at ${coin.address}.`);
    parts.push(`Quote ${coin.quoteAsset || "unread"}. Factory ${coin.factory || "unread"}. Launch id ${coin.launchId ?? "unread"}. Pool ${coin.poolId || "unread"}.`);
    parts.push(`On-chain read: ${chain.live ? "contract live" : "unread"}, name ${chain.name || "unread"}, symbol ${chain.symbol || "unread"}, factory launch id ${chain.launchId ?? "unread"}.`);
    parts.push(`Trade stays on hookit: ${coin.hookitUrl}. Most tokens go to zero. This is not financial advice.`);
  } else if (catalog?.data?.protocol) {
    const p = catalog.data.protocol;
    if (p.slug === "hookit") parts.push("Hookit is already integrated with winkpedia.");
    parts.push(`${p.name} is a project on ink. ${p.summary}`);
    parts.push(`Primary contract ${p.primary}. Docs ${p.docs}. Site ${p.site}.`);
    parts.push(`Contracts live on the public rpc: ${p.contractsLive} of ${p.contractsTotal}.`);
    if (p.lastShip) parts.push(`Last public release: ${p.lastShip.title} at ${p.lastShip.at}. Source ${p.lastShip.source}.`);
    else if (p.example) parts.push("This page is a live example. The contracts are live on ink. No public release was read, so this is a simulation of the live contracts, not a release.");
    else parts.push(p.activity === "source read" ? "The public source was read. No counted release was in that read." : "No release source was read yet.");
    if (p.slug === "hookit") {
      if (catalog.data.launches !== null && catalog.data.launches !== undefined) {
        parts.push(`Hookit coins on the public launches api: ${catalog.data.launches}. Those stay hookit coins. Trade stays on hookit.`);
      } else {
        parts.push("The hookit coin count is unread. Trade stays on hookit.");
      }
    }
    if (p.notes?.length) parts.push(...p.notes);
  } else if (catalog?.data?.overview) {
    const o = catalog.data.overview;
    parts.push(`Winkpedia currently holds ${o.protocols} projects on ink.`);
    if (o.launches !== null && o.launches !== undefined) parts.push(`Hookit coins on the public launches api: ${o.launches}. Those stay hookit coins.`);
    else parts.push("The hookit coin count is unread.");
    parts.push(`Public releases read from public sources: ${o.ships}.`);
    if (o.listedUncatalogued !== undefined) parts.push(`Apps listed on ink with no project page yet: ${o.listedUncatalogued}.`);
    for (const row of o.protocolRecords || []) {
      const activity = row.lastShip?.title ? "release read" : row.example ? "live example" : row.activity || "unread";
      const ship = row.lastShip?.title ? ` Last release: ${row.lastShip.title}.` : row.example ? " Live example." : " No public release yet.";
      parts.push(`${row.name}: ${row.primary}. ${activity}.${ship}`);
    }
  } else if (catalog?.data?.scan && intent !== "balance" && intent !== "tx") {
    const s = catalog.data.scan;
    if (s.kind === "protocol") {
      parts.push(`${s.address} is the ${s.contractName} contract of ${s.protocol?.name}. Open ${s.href}.`);
      if (s.launch?.href) parts.push(`The same address is also on the hookit launches list as ${s.launch.ticker || "a coin"}. A coin is not a project page. Open ${s.launch.href}.`);
    }
    else if (s.kind === "launch") parts.push(`${s.address} is a hookit coin. A coin is not a project page. Open ${s.href}.`);
    else if (hookit?.data?.coin) {
      const coin = hookit.data.coin;
      parts.push(`${coin.name || "unnamed"} (${coin.ticker || "no ticker"}) is a hookit coin on Ink at ${coin.address}.`);
      parts.push(`Trade stays on hookit: ${coin.hookitUrl}.`);
    } else if (s.note) parts.push(s.note);
  } else if (intent === "hookit-coin") {
    const coin = hookit?.data?.coin;
    if (coin) {
      const chain = coin.chain || {};
      parts.push(`${coin.name || "unnamed"} (${coin.ticker || "no ticker"}) is a hookit coin on Ink at ${coin.address}.`);
      parts.push(`Quote ${coin.quoteAsset || "unread"}. Factory ${coin.factory || "unread"}. Launch id ${coin.launchId ?? "unread"}. Pool ${coin.poolId || "unread"}.`);
      parts.push(`On-chain read: ${chain.live ? "contract live" : "unread"}, name ${chain.name || "unread"}, symbol ${chain.symbol || "unread"}, factory launch id ${chain.launchId ?? "unread"}.`);
      parts.push(`Trade stays on hookit: ${coin.hookitUrl}. Most tokens go to zero. This is not financial advice.`);
    } else {
      parts.push("hookit coin lookup failed");
    }
  } else if (intent === "chain-id") {
    if (facts.length) parts.push(...facts);
    if (live.length) parts.push(live[0]);
  } else if (live.length) {
    parts.push(...live);
  } else if (facts.length) {
    parts.push(...facts);
  } else if (research?.data.note) {
    parts.push(research.data.note);
  } else {
    parts.push(`no cited knowledge base entry for this question. ask ${jobList()}.`);
  }

  const coinAnswered = intent === "hookit-coin" && Boolean(hookit?.data?.coin);
  const catalogAnswered = Boolean(catalog?.data?.protocol || catalog?.data?.overview || catalog?.data?.scan);
  const answered = live.length > 0 || facts.length > 0 || coinAnswered || catalogAnswered;
  const coinVerified = intent !== "hookit-coin" || hookit?.data?.verified === true;
  return {
    ok: true,
    verified: bad.length === 0 && citations.length > 0 && answered && coinVerified,
    partial: bad.length > 0 || !answered,
    answer: parts.join("\n\n"),
    unverified: bad.map((b) => ({ kind: b.task.kind || b.task.agent, error: b.error })),
    citations
  };
}
