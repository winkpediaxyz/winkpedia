"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Eip1193 } from "@/lib/wallet";

export type WalletMode = "privy" | "browser";

export type WalletSession = {
  ready: boolean;
  mode: WalletMode;
  privyConfigured: boolean;
  account: string | null;
  chainId: number | null;
  provider: Eip1193 | null;
  busy: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  switchChain: () => Promise<void>;
};

const WalletSessionContext = createContext<WalletSession | null>(null);

export function WalletSessionProvider({ value, children }: { value: WalletSession; children: ReactNode }) {
  return <WalletSessionContext.Provider value={value}>{children}</WalletSessionContext.Provider>;
}

export function useWalletSession(): WalletSession {
  const session = useContext(WalletSessionContext);
  if (!session) throw new Error("wallet session is missing.");
  return session;
}
