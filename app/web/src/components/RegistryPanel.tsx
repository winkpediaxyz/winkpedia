"use client";

import { useCallback, useEffect, useState } from "react";
import { TARGET, sendGuarded } from "@/lib/wallet";
import { useWalletSession } from "@/lib/walletSession";
import { REGISTRY_ADDRESS, REGISTRY_PENDING, encodeEntryCount, encodeIsRegistered, encodeRegister } from "@/lib/contract";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { WalletPanel } from "@/components/WalletPanel";

const message = (err: unknown) => (err instanceof Error ? err.message : "the wallet rejected the request.");
const isBytes32 = (s: string) => /^0x[0-9a-fA-F]{64}$/.test(s);

async function ethCall(data: string): Promise<string> {
  const res = await fetch(TARGET.rpc[0], {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: REGISTRY_ADDRESS, data }, "latest"] }),
  });
  let j: { error?: { message?: string }; result?: unknown };
  try {
    j = await res.json();
  } catch {
    throw new Error("rpc returned an unreadable answer");
  }
  if (j.error) throw new Error(j.error.message ?? "eth_call failed");
  if (typeof j.result !== "string") throw new Error("eth_call returned no result");
  return j.result;
}

function explorerHref(path: string) {
  const base = TARGET.explorer.trim();
  return base ? `${base}${path}` : null;
}

export function RegistryPanel() {
  const session = useWalletSession();
  const [count, setCount] = useState<string | null>(null);
  const [checkHash, setCheckHash] = useState("");
  const [checkResult, setCheckResult] = useState<string | null>(null);
  const [regHash, setRegHash] = useState("");
  const [slug, setSlug] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!REGISTRY_ADDRESS) return;
    ethCall(encodeEntryCount())
      .then((r) => setCount(BigInt(r).toString()))
      .catch(() => setCount(null));
  }, []);

  const run = useCallback(async (task: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }, []);

  const account = session.account;
  const onTarget = session.chainId === TARGET.chainId;
  const registry = REGISTRY_ADDRESS;
  const live = Boolean(registry);

  return (
    <div className="dapp-stack">
      {!live ? (
        <div className="panel deploy-panel">
          <p className="note-title">launch soon</p>
          <p className="status">
            winkregistry is launch soon on {TARGET.name.toLowerCase()}. after the contract address is set, this page
            switches to the live contract.
          </p>
        </div>
      ) : null}

      <div className="dash-grid">
        <div className="panel desk-panel">
          <p className="note-title">registry facts</p>
          <dl className="facts">
            <dt>contract</dt>
            <dd className="mono">
              {registry ? (
                explorerHref(`/address/${registry}`) ? (
                  <a href={explorerHref(`/address/${registry}`) ?? undefined} rel="noreferrer">
                    {registry}
                  </a>
                ) : (
                  registry
                )
              ) : (
                REGISTRY_PENDING
              )}
            </dd>
            <dt>entries</dt>
            <dd className="mono">{live ? (count ?? READ_UNAVAILABLE) : REGISTRY_PENDING}</dd>
            <dt>account</dt>
            <dd className="mono">{account ?? "not connected"}</dd>
          </dl>
        </div>

        <WalletPanel note={`connect only if you need a write on ${TARGET.name.toLowerCase()}. reads stay public.`} />
      </div>

      <div className="panel">
        <p className="note-title">check a hash</p>
        <p className="status">reads stay open. a missing contract keeps the result launch soon.</p>
        <div className="row desk-actions">
          <input
            className="input mono"
            placeholder="0x... content hash (bytes32)"
            value={checkHash}
            onChange={(e) => setCheckHash(e.target.value)}
            aria-label="content hash to check"
          />
          <button
            type="button"
            className="button button-quiet"
            disabled={busy || !live || !isBytes32(checkHash)}
            onClick={() =>
              run(async () => {
                const r = await ethCall(encodeIsRegistered(checkHash));
                setCheckResult(BigInt(r) === 1n ? "registered" : "not registered");
              })
            }
          >
            check hash
          </button>
          {checkResult ? <span className="mono">{checkResult}</span> : null}
        </div>
      </div>

      <div className="panel">
        <p className="note-title">register a page hash</p>
        <p className="status">writes need the owner wallet on {TARGET.name.toLowerCase()}.</p>
        <div className="row desk-actions">
          <input
            className="input mono"
            placeholder="0x... content hash"
            value={regHash}
            onChange={(e) => setRegHash(e.target.value)}
            aria-label="content hash to register"
          />
          <input
            className="input"
            placeholder="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            aria-label="page slug"
          />
          <button
            type="button"
            className="button"
            disabled={
              busy ||
              session.busy ||
              !live ||
              !account ||
              !onTarget ||
              !session.provider ||
              !isBytes32(regHash) ||
              !slug.trim() ||
              new TextEncoder().encode(slug.trim()).length > 128
            }
            onClick={() =>
              run(async () => {
                const data = encodeRegister(regHash, slug.trim());
                const hash = await sendGuarded(session.provider!, { from: account!, to: registry!, data });
                setTxHash(hash);
              })
            }
          >
            register page hash
          </button>
        </div>
      </div>

      {txHash ? (
        <p className="mono">
          tx:{" "}
          {explorerHref(`/tx/${txHash}`) ? (
            <a href={explorerHref(`/tx/${txHash}`) ?? undefined} rel="noreferrer">
              {txHash}
            </a>
          ) : (
            txHash
          )}
        </p>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
    </div>
  );
}
