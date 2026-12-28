"use client";

import type { ReactNode } from "react";
import { PrivyProvider } from "@privy-io/react-auth";
import { BrowserWalletSession } from "@/components/BrowserWalletSession";
import { PrivyWalletSession } from "@/components/PrivyWalletSession";
import { PRIVY_ACCENT, PRIVY_APP_ID, PRIVY_CLIENT_ID, privyConfigured, privyInkChain } from "@/lib/privy";

export function PrivyRoot({ children }: { children: ReactNode }) {
  if (!privyConfigured) {
    return <BrowserWalletSession>{children}</BrowserWalletSession>;
  }

  return (
    <PrivyProvider
      appId={PRIVY_APP_ID}
      clientId={PRIVY_CLIENT_ID || undefined}
      config={{
        loginMethods: ["wallet"],
        appearance: {
          theme: "light",
          accentColor: PRIVY_ACCENT,
          walletChainType: "ethereum-only",
        },
        defaultChain: privyInkChain,
        supportedChains: [privyInkChain],
        embeddedWallets: {
          ethereum: { createOnLogin: "off" },
        },
      }}
    >
      <PrivyWalletSession>{children}</PrivyWalletSession>
    </PrivyProvider>
  );
}
