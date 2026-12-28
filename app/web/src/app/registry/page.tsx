import Link from "next/link";
import { WalletPanelNote } from "@/components/WalletPanelNote";
import { RegistryPanel } from "@/components/RegistryPanel";
import { TARGET } from "@/lib/wallet";
import { InkWord } from "@/components/InkWord";
import { REGISTRY_ADDRESS, REGISTRY_PENDING } from "@/lib/contract";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { getChainStatus } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function RegistryPage() {
  const deployed = Boolean(REGISTRY_ADDRESS);
  const status = await getChainStatus();
  return (
    <>
            <header className="masthead">
        <p className="kicker">registry</p>
        <h1>
          page hashes, on <InkWord>{TARGET.name.toLowerCase()}</InkWord>
        </h1>
        <p className="lede">
          winkregistry stores hashes of curated research pages on {TARGET.name.toLowerCase()}. this page is the contract
          surface. the live dashboard stays on the dapp.
        </p>
      </header>
      <section className="stat-grid stat-grid-3" aria-label="live ink status">
        <div className="stat-card">
          <p className="stat-value">{status.ok ? (status.verified ? "live" : "mismatch") : READ_UNAVAILABLE}</p>
          <p className="stat-label">
            ink rpc
            {status.ok ? "" : " · backend offline"}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{status.ok ? status.blockNumber : READ_UNAVAILABLE}</p>
          <p className="stat-label">latest block from the public rpc</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{deployed ? "live" : REGISTRY_PENDING}</p>
          <p className="stat-label">{deployed ? "registry address is set" : "contract launch"}</p>
        </div>
      </section>
      {!status.ok ? (
        <p className="error" style={{ marginTop: 16 }}>
          ink status unavailable: {status.error ?? "backend offline"}.
        </p>
      ) : null}
      <section className="section">
        <RegistryPanel />
      </section>
      <section className="section">
        <WalletPanelNote />
      </section>
      <section className="section">
        <p className="hero-actions">
          <Link className="button" href="/dapp">
            back to the dapp
          </Link>
        </p>
      </section>
    </>
  );
}
