import Link from "next/link";
import { InkWord } from "@/components/InkWord";
import { OwnerCheck } from "@/components/OwnerCheck";
import { WalletPanel } from "@/components/WalletPanel";
import { getCatalog, getChainStatus, getHookitCoins } from "@/lib/api";
import { EXAMPLE } from "@/lib/example";
import { REGISTRY_ADDRESS, REGISTRY_PENDING } from "@/lib/contract";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { formatShipDate, lastShipLabel } from "@/lib/format";
import { TARGET } from "@/lib/wallet";

export const dynamic = "force-dynamic";

export default async function DappPage() {
  const [status, catalog, hookit] = await Promise.all([getChainStatus(), getCatalog(), getHookitCoins("", 3)]);
  const deployed = Boolean(REGISTRY_ADDRESS);

  return (
    <>
            <header className="masthead">
        <p className="kicker">dapp</p>
        <h1>
          the live <InkWord>dashboard</InkWord>
        </h1>
        <p className="lede">
          this dashboard shows only what the public rpc and the catalog api can answer: whether ink is live, the latest
          block, projects, hookit coins, public releases that were read, and whether the registry address is set. a
          missing read stays unread.
        </p>
      </header>
      <section className="stat-grid" aria-label="live dashboard status">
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
          <p className="stat-value">{catalog.ok && catalog.protocols !== undefined ? catalog.protocols : READ_UNAVAILABLE}</p>
          <p className="stat-label">projects from the catalog</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">
            {catalog.ok && catalog.listedUncatalogued !== undefined ? catalog.listedUncatalogued : READ_UNAVAILABLE}
          </p>
          <p className="stat-label">listed on ink, no project page yet</p>
        </div>
      </section>
      {!status.ok ? (
        <p className="error" style={{ marginTop: 16 }}>
          ink status unavailable: {status.error ?? "backend offline"}.
        </p>
      ) : null}

      <section className="section">
        <div className="dash-grid">
          <WalletPanel
            note={`connect to check whether this wallet owns a catalogued contract, or to write on ${TARGET.name.toLowerCase()}. reads stay public.`}
          />
          <div className="panel desk-panel">
            <p className="note-title">registry</p>
            <p className="status">
              {deployed
                ? "the contract address is set. open the registry to read entries or check a hash."
                : "winkregistry is launch soon. the registry page stays open, and writes stay closed."}
            </p>
            <dl className="facts">
              <dt>contract</dt>
              <dd className="mono">{REGISTRY_ADDRESS ?? REGISTRY_PENDING}</dd>
              <dt>network</dt>
              <dd className="mono">
                {TARGET.name.toLowerCase()}
              </dd>
              <dt>launches</dt>
              <dd className="mono">
                {catalog.ok && catalog.launches !== null && catalog.launches !== undefined ? catalog.launches : READ_UNAVAILABLE}
              </dd>
              <dt>releases read</dt>
              <dd className="mono">
                {catalog.ok && catalog.ships !== undefined && !(catalog.ships === 0 && catalog.shipUnread?.length)
                  ? catalog.ships
                  : READ_UNAVAILABLE}
              </dd>
              <dt>registry</dt>
              <dd className="mono">{deployed ? "live" : REGISTRY_PENDING}</dd>
            </dl>
            <p className="hero-actions desk-actions">
              <Link className="button" href="/registry">
                open the registry
              </Link>
              <Link className="button button-quiet" href="/explore">
                open the catalog →
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <OwnerCheck />
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">already integrated</h2>
          <p className="section-note">hookit. the factory, $hkt, and newest coins stay on their own reads.</p>
        </div>
        <div className="home-example">
          <div className="home-example-card">
            <p className="tagline">already integrated</p>
            <h3>hookit</h3>
            <dl className="facts">
              <dt>factory</dt>
              <dd className="mono">
                <Link href={`/scan/${EXAMPLE.factory}`}>{EXAMPLE.factory}</Link>
              </dd>
              <dt>$hkt</dt>
              <dd className="mono">
                <Link href={`/scan/${EXAMPLE.hkt}`}>{EXAMPLE.hkt}</Link>
              </dd>
            </dl>
            <p className="hero-actions">
              <Link className="button" href={`/project/${EXAMPLE.slug}`}>
                open the project
              </Link>
            </p>
          </div>
          <div className="home-example-card">
            <p className="tagline">hookit coins</p>
            <h3>launched on the factory</h3>
            {hookit.coins.length === 0 ? (
              <p className="status">the hookit coin list is unread.</p>
            ) : (
              <div className="coin-list">
                {hookit.coins.map((coin) => (
                  <Link className="coin-row" key={coin.address} href={`/hookit/${coin.address}`}>
                    <span className="coin-ticker">{coin.ticker || READ_UNAVAILABLE}</span>
                    <span>
                      <strong>{coin.name || "unnamed"}</strong>
                      <span className="status">hookit coin · {coin.address}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
            <p className="hero-actions">
              <Link className="button button-quiet" href="/hookit">
                open the coin list
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">projects</h2>
          <p className="section-note">the catalog the dashboard can actually open</p>
        </div>
        {!catalog.ok || !catalog.protocolRecords?.length ? (
          <p className="status">the protocol catalog is unread.</p>
        ) : (
          <div className="coin-list">
            {catalog.protocolRecords.map((row) => (
              <Link className="coin-row" key={row.slug} href={`/project/${row.slug}`}>
                <span className="coin-ticker">{row.name}</span>
                <span>
                  <strong>{row.primary}</strong>
                  <span className="status">
                    {row.contractsLive} of {row.contractsTotal} contracts live · last release {lastShipLabel(row)}
                  </span>
                </span>
                <span className="more-link">open →</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">recent releases</h2>
          <p className="section-note">only releases the catalog read from a public source</p>
        </div>
        {!catalog.ok || !catalog.latestShips?.length ? (
          <p className="status">no release source was read yet.</p>
        ) : (
          <div className="coin-list">
            {catalog.latestShips.map((ship) => (
              <a className="coin-row" key={`${ship.source}-${ship.at}`} href={ship.source} rel="noreferrer">
                <span className="coin-ticker">{ship.name}</span>
                <span>
                  <strong>{ship.title}</strong>
                  <span className="status">
                    {formatShipDate(ship.at)} · {ship.repo}
                  </span>
                </span>
                <span className="more-link">source →</span>
              </a>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
