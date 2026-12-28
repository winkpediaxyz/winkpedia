"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { connect, getProvider, readChainId, switchToTarget, type Eip1193 } from "@/lib/wallet";
import { WalletSessionProvider, type WalletSession } from "@/lib/walletSession";

const message = (err: unknown) => (err instanceof Error ? err.message : "the wallet rejected the request.");

export function BrowserWalletSession({ children }: { children: ReactNode }) {
  const [provider, setProvider] = useState<Eip1193 | null>(null);
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const found = getProvider();
    setProvider(found);
    setReady(true);
    if (!found) return;
    readChainId(found)
      .then(setChainId)
      .catch(() => setChainId(null));
    if (!found.on) return;
    const onChain = (raw: unknown) => setChainId(Number.parseInt(String(raw), 16));
    const onAccounts = (raw: unknown) => setAccount(Array.isArray(raw) && typeof raw[0] === "string" ? raw[0] : null);
    found.on("chainChanged", onChain);
    found.on("accountsChanged", onAccounts);
    return () => {
      found.removeListener?.("chainChanged", onChain);
      found.removeListener?.("accountsChanged", onAccounts);
    };
  }, []);

  const run = useCallback(async (task: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch (err) {
      setError(message(err));
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  const value = useMemo<WalletSession>(
    () => ({
      ready,
      mode: "browser",
      privyConfigured: false,
      account,
      chainId,
      provider,
      busy,
      error,
      connect: async () => {
        if (!provider) throw new Error("no browser wallet found.");
        await run(async () => {
          setAccount(await connect(provider));
          setChainId(await readChainId(provider));
        });
      },
      disconnect: async () => {
        setAccount(null);
      },
      switchChain: async () => {
        if (!provider) throw new Error("no browser wallet found.");
        await run(async () => {
          await switchToTarget(provider);
          setChainId(await readChainId(provider));
        });
      },
    }),
    [account, busy, chainId, error, provider, ready, run],
  );

  return <WalletSessionProvider value={value}>{children}</WalletSessionProvider>;
}
