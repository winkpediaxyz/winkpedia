"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { CatalogSearch } from "@/components/CatalogSearch";
import { LiveStrip } from "@/components/LiveStrip";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteRail } from "@/components/SiteRail";

export function AppShell({
  children,
  chain,
  coins,
  releases,
}: {
  children: ReactNode;
  chain: { ok?: boolean; verified?: boolean; chainId?: string; blockNumber?: string };
  coins: string[];
  releases: string[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="app-shell">
      <SiteRail open={open} onNavigate={() => setOpen(false)} />
      {open ? <button type="button" className="rail-scrim" aria-label="close menu" onClick={() => setOpen(false)} /> : null}
      <div className="app-main">
        <header className="app-top">
          <button
            type="button"
            className="rail-toggle"
            aria-expanded={open}
            aria-label={open ? "close menu" : "open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            menu
          </button>
          <CatalogSearch inputId="shell-q" />
          <p className="top-live">
            {chain.ok && chain.verified ? "ink live" : "ink unread"}
            {chain.ok && chain.blockNumber ? ` · ${chain.blockNumber}` : ""}
          </p>
          <Link className="pill" href="/project/hookit">
            read hookit →
          </Link>
        </header>
        <LiveStrip initial={chain} coins={coins} releases={releases} />
        <div className="app-page">{children}</div>
        <SiteFooter />
      </div>
    </div>
  );
}
