"use client";

import { TARGET } from "@/lib/wallet";
import { useWalletSession } from "@/lib/walletSession";

export function WalletPanel({ note }: { note?: string }) {
  const session = useWalletSession();
  const onTarget = session.chainId === TARGET.chainId;

  return (
    <div className="panel desk-panel">
      <p className="note-title">wallet</p>
      {note ? <p className="status">{note}</p> : null}

      {!session.privyConfigured ? (
        <p className="status">privy is not set. connect uses the browser provider.</p>
      ) : (
        <p className="status">connect with privy on {TARGET.name.toLowerCase()}.</p>
      )}

      {!session.ready ? <p className="status">looking for a wallet.</p> : null}

      {session.ready && session.mode === "browser" && !session.provider ? (
        <p className="status">no browser wallet found. install one that exposes an eip-1193 provider, then reload.</p>
      ) : null}

      {session.ready && session.account ? (
        <dl className="facts">
          <dt>account</dt>
          <dd className="mono">{session.account}</dd>
          <dt>network</dt>
          <dd>{onTarget ? `on ${TARGET.name.toLowerCase()}` : `not on ${TARGET.name.toLowerCase()}. transactions are blocked.`}</dd>
        </dl>
      ) : null}

      {session.ready && !session.account ? <p className="status">not connected.</p> : null}

      <div className="row desk-actions">
        {!session.account ? (
          <button
            type="button"
            className="button"
            disabled={!session.ready || session.busy || (session.mode === "browser" && !session.provider)}
            onClick={() => session.connect().catch(() => undefined)}
          >
            connect wallet
          </button>
        ) : null}
        {session.account && !onTarget ? (
          <button
            type="button"
            className="button"
            disabled={session.busy}
            onClick={() => session.switchChain().catch(() => undefined)}
          >
            switch to {TARGET.name.toLowerCase()}
          </button>
        ) : null}
        {session.account ? (
          <button
            type="button"
            className="button button-quiet"
            disabled={session.busy}
            onClick={() => session.disconnect().catch(() => undefined)}
          >
            disconnect
          </button>
        ) : null}
      </div>

      {session.error ? (
        <p className="error" role="alert">
          {session.error}
        </p>
      ) : null}
    </div>
  );
}
