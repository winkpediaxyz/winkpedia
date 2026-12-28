"use client";

import { useState, type ReactNode } from "react";
import { ask, type QueryResult } from "@/lib/api";

const SUGGESTIONS = [
  "what is hookit",
  "hookit coin 0xcf010BA185Fd6ee6027b141e2C32614D673f8258",
  "0x8098eD381d8145682618Eb2de779dB0d06d4050a",
  "what projects are on ink",
  "what is tydro",
  "who shipped on ink",
  "live ink status",
];

function renderAnswer(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /(https?:\/\/[^\s]+)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = re.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const href = match[1].replace(/[.,)]+$/, "");
    nodes.push(
      <a key={`u-${key++}`} href={href} rel="noreferrer">
        {href}
      </a>,
    );
    last = match.index + href.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function AgentConsole() {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<QueryResult | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (question = q) => {
    const next = question.trim();
    if (!next || busy) return;
    setQ(next);
    setBusy(true);
    setErr(null);
    setRes(null);
    try {
      setRes(await ask(next));
    } catch (e) {
      setRes(null);
      setErr(e instanceof Error ? e.message : "request failed");
    } finally {
      setBusy(false);
    }
  };

  const paragraphs = (res?.answer || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="agent-desk">
      <div className="panel console-panel">
        <div className="console-head">
          <p className="note-title">ask about ink</p>
          <p className="status">
            one question in, a cited answer out. empty input stays closed. the same ask is winkpedia_ask over mcp.
          </p>
        </div>
        <div className="suggest-row">
          {SUGGESTIONS.map((item) => (
            <button key={item} type="button" className="suggest-pill" onClick={() => submit(item)} disabled={busy}>
              {item}
            </button>
          ))}
        </div>
        <label htmlFor="agent-q" className="status">
          question
        </label>
        <div className="row">
          <input
            id="agent-q"
            className="input mono"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="what is the record for tydro / paste a hookit contract"
            aria-label="Question for the builder record"
          />
          <button type="button" className="button" disabled={busy || !q.trim()} onClick={() => submit()}>
            {busy ? "running" : "ask"}
          </button>
        </div>
        {err ? <p className="error">{err}</p> : null}
      </div>

      {busy ? (
        <div className="panel answer-panel answer-idle">
          <p className="note-title">reading sources</p>
          <p className="status">the catalog, the knowledge base, and the public rpc answer only when the question needs them.</p>
        </div>
      ) : null}

      {res ? (
        <>
          <div className="panel answer-panel">
            {!res.ok ? (
              <p className="row">
                <span className="badge badge-bad">failed</span>
              </p>
            ) : null}
            {paragraphs.length ? (
              <div className="answer-copy">
                {paragraphs.map((line) => (
                  <p key={line}>{renderAnswer(line)}</p>
                ))}
              </div>
            ) : null}
            {res.error ? <p className="error">{res.error}</p> : null}
            {res.unverified?.length ? (
              <p className="error">could not confirm: {res.unverified.map((u) => `${u.kind} (${u.error})`).join(", ")}</p>
            ) : null}
          </div>

          {res.citations?.length ? (
            <div className="cite-grid">
              {res.citations.map((c, i) => (
                <div className="source-card" key={`${c.source}-${i}`}>
                  <p className="tagline">{c.method || "source"}{c.slug ? ` · ${c.slug}` : ""}</p>
                  <p className="mono cite-source">
                    {c.source.startsWith("http") ? (
                      <a href={c.source} rel="noreferrer">
                        {c.source}
                      </a>
                    ) : (
                      c.source
                    )}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {res.trace?.length ? (
            <div>
              <p className="section-note">how this answer was made</p>
              <div className="trace-grid" aria-label="pipeline trace">
                {res.trace.map((step, i) => (
                  <div className="stat-card trace-card" key={`${step.agent}-${i}`}>
                    <p className="tagline">{step.agent === "research" ? "research" : step.kind ? `${step.agent} · ${step.kind}` : step.agent}</p>
                    <p className="trace-detail">{step.detail}</p>
                    <span className={`badge ${step.ok ? "badge-ok" : "badge-bad"}`}>{step.ok ? "ok" : "failed"}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : !busy ? (
        <div className="panel answer-panel answer-idle">
          <p className="note-title">the answer lands here</p>
          <p className="status">ask what hookit is, a hookit coin by address, the hookit factory, what projects are on ink, who shipped on ink, or live ink status.</p>
        </div>
      ) : null}
    </div>
  );
}
