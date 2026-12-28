import Link from "next/link";
import { getCatalog, getHookitCoins, getProtocol } from "@/lib/api";
import { EXAMPLE } from "@/lib/example";
import { InkWord } from "@/components/InkWord";
import { NARRATIVE } from "@/lib/narrative";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { activityLabel, formatShipDate, lastShipLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [hookit, catalog, example] = await Promise.all([
    getHookitCoins("", 3),
    getCatalog(),
    getProtocol(EXAMPLE.slug),
  ]);
  const records = [...(catalog.protocolRecords || [])].sort((a, b) => {
    if (a.slug === EXAMPLE.slug) return -1;
    if (b.slug === EXAMPLE.slug) return 1;
    return 0;
  });
  const ships =
    catalog.ok && catalog.ships !== undefined && !(catalog.ships === 0 && catalog.shipUnread?.length)
      ? catalog.ships
      : READ_UNAVAILABLE;
  const listedApps = catalog.uncataloguedApps || [];

  return (
    <>
      <div className="home-first">
        <section className="home-hero">
          <p className="kicker">{NARRATIVE.kicker}</p>
          <h1>
            {NARRATIVE.heroLead} <InkWord>{NARRATIVE.heroAccent}</InkWord>
          </h1>
          <p className="lede">{NARRATIVE.heroWhy}</p>
          <p className="hero-actions home-hero-actions">
            <Link className="button" href={`/project/${EXAMPLE.slug}`}>
              open hookit
            </Link>
            <Link className="button button-quiet" href="/agent">
              ask the record
            </Link>
          </p>
        </section>

        <section className="stat-grid home-proof" aria-label="live builder record figures">
          <div className="stat-card">
            <p className="stat-value">{catalog.ok && catalog.protocols !== undefined ? catalog.protocols : READ_UNAVAILABLE}</p>
            <p className="stat-label">projects</p>
          </div>
          <div className="stat-card">
            <p className="stat-value">{ships}</p>
            <p className="stat-label">public releases</p>
          </div>
          <div className="stat-card">
            <p className="stat-value">{catalog.ok && catalog.listed !== undefined ? catalog.listed : READ_UNAVAILABLE}</p>
            <p className="stat-label">listed apps</p>
          </div>
          <div className="stat-card">
            <p className="stat-value">{catalog.ok && catalog.launches !== undefined && catalog.launches !== null ? catalog.launches : READ_UNAVAILABLE}</p>
            <p className="stat-label">hookit coins</p>
          </div>
        </section>
      </div>

      <section className="section" id="ships" aria-labelledby="ships-title">
        <div className="section-head">
          <h2 className="section-title" id="ships-title">
            recent public ships
          </h2>
          <p className="section-note">one latest public release per project from the last 30 days</p>
        </div>
        {!catalog.ok || catalog.shipUnread?.length ? (
          <p className="status">
            {catalog.latestShips?.length
              ? "some release sources are unread. only releases that were read are listed."
              : "the release sources are unread."}
          </p>
        ) : null}
        {!catalog.ok || !catalog.latestShips?.length ? (
          catalog.ok && !catalog.shipUnread?.length ? (
            <p className="status">no recent public release was read in the last 30 days.</p>
          ) : null
        ) : (
          <div className="ship-grid">
            {catalog.latestShips.map((ship) => (
              <a className="ship-card card-lift" key={`${ship.source}-${ship.at}`} href={ship.source} rel="noreferrer">
                <p className="tagline">{ship.name}</p>
                <h3>{ship.title}</h3>
                <p className="status">
                  {formatShipDate(ship.at)} · {ship.kind === "release" ? "github release" : ship.kind === "npm" ? "npm package" : ship.repo}
                </p>
                <span className="more-link">source →</span>
              </a>
            ))}
          </div>
        )}
        <Link className="more-link" href="/ships">
          all releases →
        </Link>
      </section>

      <section className="section" id="catalog" aria-labelledby="catalog-title">
        <div className="section-head">
          <h2 className="section-title" id="catalog-title">
            project records
          </h2>
          <p className="section-note">docs, live contracts, and the last public ship that was read</p>
        </div>
        {!catalog.ok || !records.length ? (
          <p className="status">the project list is unread.</p>
        ) : (
          <div className="table-wrap">
            <table className="record-table">
              <thead>
                <tr>
                  <th>project</th>
                  <th>primary contract</th>
                  <th>live check</th>
                  <th>activity</th>
                  <th>last release</th>
                </tr>
              </thead>
              <tbody>
                {records.map((row) => (
                  <tr key={row.slug}>
                    <td>
                      <Link href={`/project/${row.slug}`}>{row.name}</Link>
                      {row.slug === EXAMPLE.slug ? <span className="status"> · already integrated</span> : null}
                    </td>
                    <td className="mono">{row.primary}</td>
                    <td>
                      {row.contractsLive} of {row.contractsTotal}
                    </td>
                    <td>{activityLabel(row)}</td>
                    <td>
                      {row.lastShip ? (
                        <>
                          {row.lastShip.title}
                          <span className="status"> · {formatShipDate(row.lastShip.at)}</span>
                        </>
                      ) : (
                        lastShipLabel(row)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Link className="more-link" href="/explore">
          open the catalog →
        </Link>
      </section>

      <section className="section" id="listed" aria-labelledby="listed-title">
        <div className="section-head">
          <h2 className="section-title" id="listed-title">
            listed, not yet catalogued
          </h2>
          <p className="section-note">
            {catalog.ok && catalog.listedUncatalogued !== undefined
              ? `${catalog.listedUncatalogued} apps named on ink still have no project page`
              : "a listing is not a project page"}
          </p>
        </div>
        {!catalog.ok ? (
          <p className="status">the listed apps are unread.</p>
        ) : listedApps.length === 0 ? (
          <p className="status">every listed app in this read already has a project page, or the listed source is empty.</p>
        ) : (
          <ul className="listed-grid">
            {listedApps.map((app) => (
              <li className="listed-card" key={app.name}>
                <strong>{app.name}</strong>
                <span className="status">listed on ink</span>
              </li>
            ))}
          </ul>
        )}
        <Link className="more-link" href="/explore">
          open listed apps →
        </Link>
      </section>

      <section className="section" id="example" aria-labelledby="example-title">
        <div className="section-head">
          <h2 className="section-title" id="example-title">
            read hookit
          </h2>
          <p className="section-note">already integrated. coins stay coins. trading stays on hookit.</p>
        </div>
        <div className="home-example">
          <div className="home-example-card">
            <p className="tagline">already integrated</p>
            {!example.protocol ? (
              <p className="status">the hookit project read is unread.</p>
            ) : (
              <>
                <h3>{example.protocol.name}</h3>
                <p className="status">{example.protocol.summary}</p>
                <dl className="facts">
                  <dt>activity</dt>
                  <dd>{activityLabel(example.protocol)}</dd>
                  <dt>contracts</dt>
                  <dd>
                    {example.protocol.contractsLive} of {example.protocol.contractsTotal} live
                  </dd>
                  <dt>last release</dt>
                  <dd>{example.protocol.lastShip ? example.protocol.lastShip.title : lastShipLabel(example.protocol)}</dd>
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
              </>
            )}
          </div>
          <div className="home-example-card">
            <p className="tagline">hookit coins</p>
            <h3>launched on the factory</h3>
            <p className="status">a coin is not a project page. newest coins from the live launches api.</p>
            {hookit.coins.length === 0 ? (
              <p className="status">the hookit coin list is unread.</p>
            ) : (
              <div className="coin-list">
                {hookit.coins.map((coin) => (
                  <Link className="coin-row" key={coin.address} href={`/hookit/${coin.address}`}>
                    <span className="coin-ticker">{coin.ticker || READ_UNAVAILABLE}</span>
                    <span>
                      <strong>{coin.name || "unnamed"}</strong>
                      <span className="status">
                        {coin.quoteAsset || "quote unread"} · {coin.address}
                      </span>
                    </span>
                    <span className="more-link">open →</span>
                  </Link>
                ))}
              </div>
            )}
            <p className="hero-actions">
              <Link className="button button-quiet" href="/hookit">
                open the coin list
              </Link>
              <a className="button button-quiet" href="https://www.hookit.fun" rel="noreferrer">
                trade on hookit
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="closing">
        <div>
          <h2>{NARRATIVE.closingTitle}</h2>
          <p>{NARRATIVE.closingBody}</p>
        </div>
        <div className="hero-actions">
          <Link className="button button-white" href="/explore">
            open the catalog
          </Link>
          <Link className="button button-ghost" href="/agent">
            {NARRATIVE.read} →
          </Link>
        </div>
      </section>
    </>
  );
}
