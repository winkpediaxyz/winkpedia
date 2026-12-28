"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getOwnerCheck, type OwnerCheckResult } from "@/lib/api";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { useWalletSession } from "@/lib/walletSession";

export function OwnerCheck() {
  const session = useWalletSession();
  const [result, setResult] = useState<OwnerCheckResult | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session.account) {
      setResult(null);
      setBusy(false);
      return;
    }
    let cancelled = false;
    setBusy(true);
    getOwnerCheck(session.account)
      .then((read) => {
        if (!cancelled) setResult(read);
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session.account]);

  return (
    <div className="panel">
      <p className="note-title">owner check</p>
      <p className="status">
        connect a wallet. the desk reads owner() on catalogued contracts. a match names the project and the contract. no
        match is not a partnership stamp. a listed app with no catalogued contract is not checked. a contract with no
        owner() reads no owner. a failed read stays unread.
      </p>

      {!session.account ? <p className="status">not connected. the owner check waits for a wallet.</p> : null}
      {session.account && busy ? <p className="status">reading owner() on catalogued contracts.</p> : null}

      {session.account && !busy && result && !result.ok ? (
        <p className="status">{result.error ?? READ_UNAVAILABLE}</p>
      ) : null}

      {session.account && !busy && result?.ok ? (
        <>
          <dl className="facts">
            <dt>account</dt>
            <dd className="mono">{result.address}</dd>
            <dt>contracts checked</dt>
            <dd className="mono">{result.checked ?? READ_UNAVAILABLE}</dd>
            <dt>owner matches</dt>
            <dd className="mono">{result.matches?.length ?? 0}</dd>
            <dt>no owner</dt>
            <dd className="mono">{result.noOwner?.length ?? 0}</dd>
            <dt>unread</dt>
            <dd className="mono">{result.unread?.length ?? 0}</dd>
          </dl>

          {result.matches && result.matches.length > 0 ? (
            <div className="coin-list">
              {result.matches.map((row) => (
                <Link className="coin-row" key={`${row.slug}-${row.contract}`} href={`/project/${row.slug}`}>
                  <span className="coin-ticker">{row.name}</span>
                  <span>
                    <strong>{row.contractName}</strong>
                    <span className="status">owner() named this wallet · {row.contract}</span>
                  </span>
                  <span className="more-link">open →</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="status">no catalogued contract named this wallet as owner.</p>
          )}

          {result.noOwner && result.noOwner.length > 0 ? (
            <p className="status">{result.noOwner.length} catalogued contracts have no owner().</p>
          ) : null}

          {result.unread && result.unread.length > 0 ? (
            <p className="status">{result.unread.length} catalogued contracts stayed unread for owner().</p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
