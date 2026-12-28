"use client";

import { useState } from "react";
import { claimMessage } from "@/lib/claim";
import { TARGET, signMessage } from "@/lib/wallet";
import { useWalletSession } from "@/lib/walletSession";

const ADDR = /^0x[a-fA-F0-9]{40}$/;

type ClaimResult = {
  ok?: boolean;
  error?: string;
  claim?: { id: string; status: string; note?: string };
};

function parseContracts(raw: string) {
  return raw
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function ClaimForm() {
  const session = useWalletSession();
  const [name, setName] = useState("");
  const [docs, setDocs] = useState("");
  const [site, setSite] = useState("");
  const [contracts, setContracts] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClaimResult | null>(null);
  const onTarget = session.chainId === TARGET.chainId;

  return (
    <form
      className="claim-form"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setResult(null);
        if (!session.account || !session.provider) {
          setError("connect a wallet first.");
          return;
        }
        if (!onTarget) {
          setError("switch the wallet to ink first.");
          return;
        }
        const list = parseContracts(contracts);
        if (!list.length || list.some((item) => !ADDR.test(item))) {
          setError("paste at least one full ink contract.");
          return;
        }
        setBusy(true);
        try {
          const message = claimMessage({ wallet: session.account, name, docs, site, contracts: list });
          const signature = await signMessage(session.provider, session.account, message);
          const response = await fetch("/api/catalog/claims", {
            method: "POST",
            headers: { "content-type": "application/json" },
            signal: AbortSignal.timeout(35000),
            body: JSON.stringify({
              chain: 57073,
              wallet: session.account,
              name,
              docs,
              site,
              contracts: list,
              signature,
            }),
          });
          const body = (await response.json()) as ClaimResult;
          if (!response.ok || !body.ok) {
            setError(body.error || "the claim stayed unread.");
            return;
          }
          setResult(body);
        } catch (err) {
          setError(err instanceof Error ? err.message : "the wallet rejected the request.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="claim-name">project name</label>
      <input id="claim-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      <label htmlFor="claim-docs">official docs</label>
      <input
        id="claim-docs"
        className="input"
        value={docs}
        onChange={(e) => setDocs(e.target.value)}
        placeholder="https://"
        required
      />
      <label htmlFor="claim-site">site</label>
      <input id="claim-site" className="input" value={site} onChange={(e) => setSite(e.target.value)} placeholder="https://" />
      <label htmlFor="claim-contracts">ink contracts</label>
      <textarea
        id="claim-contracts"
        className="input input-area"
        value={contracts}
        onChange={(e) => setContracts(e.target.value)}
        placeholder="0x"
        required
      />
      <p className="status">
        the wallet signs the name, the docs, the site, and the contracts. the desk reads owner() on the submitted contracts. a match is not a catalog entry and
        not a partnership stamp. the claim waits for review.
      </p>
      <div className="row">
        <button type="submit" className="button" disabled={busy || !session.account}>
          sign and send the claim
        </button>
      </div>
      {error ? <p className="error">{error}</p> : null}
      {result?.claim ? (
        <p className="status">
          claim {result.claim.id} is {result.claim.status}. a listing is not a catalog entry.
        </p>
      ) : null}
    </form>
  );
}
