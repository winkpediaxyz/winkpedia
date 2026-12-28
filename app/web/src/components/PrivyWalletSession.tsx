"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { parsePrivyChainId } from "@/lib/privy";
import { TARGET, type Eip1193 } from "@/lib/wallet";
import { WalletSessionProvider, type WalletSession } from "@/lib/walletSession";

const message = (err: unknown) => (err instanceof Error ? err.message : "the wallet rejected the request.");

export function PrivyWalletSession({ children }: { children: ReactNode }) {
  const { ready, authenticated, login, logout } = usePrivy();
  const { wallets, ready: walletsReady } = useWallets();
  const wallet = wallets[0] ?? null;
  const [provider, setProvider] = useState<Eip1193 | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!wallet) {
      setProvider(null);
      return;
    }
    wallet
      .getEthereumProvider()
      .then((found) => {
        if (!cancelled) setProvider(found as Eip1193);
      })
      .catch(() => {
        if (!cancelled) setProvider(null);
      });
    return () => {
      cancelled = true;
    };
  }, [wallet]);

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
      ready: ready && walletsReady,
      mode: "privy",
      privyConfigured: true,
      account: wallet?.address ?? null,
      chainId: parsePrivyChainId(wallet?.chainId),
      provider,
      busy,
      error,
      connect: async () => {
        await run(async () => {
          if (!authenticated) login();
        });
      },
      disconnect: async () => {
        await run(async () => {
          await logout();
        });
      },
      switchChain: async () => {
        if (!wallet) throw new Error("connect a wallet first.");
        await run(async () => {
          await wallet.switchChain(TARGET.chainId);
        });
      },
    }),
    [authenticated, busy, error, login, logout, provider, ready, run, wallet, walletsReady],
  );

  return <WalletSessionProvider value={value}>{children}</WalletSessionProvider>;
}
