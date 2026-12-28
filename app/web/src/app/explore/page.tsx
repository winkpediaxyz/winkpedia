import Link from "next/link";
import { InkWord } from "@/components/InkWord";
import { CatalogSearch } from "@/components/CatalogSearch";
import { getCatalog, searchCatalog } from "@/lib/api";
import { EXAMPLE } from "@/lib/example";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { activityLabel, lastShipLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const [catalog, search] = await Promise.all([getCatalog(), searchCatalog(query, 20)]);
  const protocols = [...search.protocols].sort((a, b) => {
    if (a.slug === EXAMPLE.slug) return -1;
    if (b.slug === EXAMPLE.slug) return 1;
    return 0;
  });
  const records = new Map((catalog.protocolRecords || []).map((row) => [row.slug, row]));

  return (
    <>
            <header className="masthead">
        <p className="kicker">catalog</p>
        <h1>
          project <InkWord>records</InkWord>
        </h1>
        <p className="lede">
          search a name, a ticker, or a contract. each project row names the activity read. projects, hookit coins, and
          listed apps stay on their own lists. search hookit to see the project and the coins apart.
        </p>
      </header>
      <CatalogSearch initial={query} />
      {!query ? (
        <p className="status" style={{ marginTop: 16 }}>
          hookit is already integrated.{" "}
          <Link href="/explore?q=hookit">search hookit</Link>
          {" · "}
          <Link href="/project/hookit">open the project</Link>
        </p>
      ) : null}
      <section className="stat-grid" aria-label="catalog counts">
        <div className="stat-card">
          <p className="stat-value">{catalog.ok && catalog.protocols !== undefined ? catalog.protocols : READ_UNAVAILABLE}</p>
          <p className="stat-label">projects</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{catalog.ok && catalog.launches !== null && catalog.launches !== undefined ? catalog.launches : READ_UNAVAILABLE}</p>
          <p className="stat-label">hookit coins</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">
            {catalog.ok && catalog.ships !== undefined && !(catalog.ships === 0 && catalog.shipUnread?.length)
              ? catalog.ships
              : READ_UNAVAILABLE}
          </p>
          <p className="stat-label">public releases</p>
        </div>
        <Link className="stat-card stat-card-accent card-lift" href="/scan">
          <p className="stat-label">paste a contract</p>
          <p className="stat-feature">open lookup →</p>
        </Link>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">projects</h2>
          <p className="section-note">{query ? `matches for ${query}` : "projects with cited docs and live contracts"}</p>
        </div>
        {protocols.length === 0 ? (
          <p className="status">no project matches this search.</p>
        ) : (
          <div className="coin-list">
            {protocols.map((row) => {
              const record = records.get(row.slug);
              return (
              <Link className="coin-row" key={row.slug} href={row.href}>
                <span className="coin-ticker">{row.name}</span>
                <span>
                  <strong>{row.primary}</strong>
                  <span className="status">
                    {row.slug === EXAMPLE.slug ? "already integrated · " : ""}
                    {record ? activityLabel(record) : "project"}
                    {record?.lastShip ? ` · ${lastShipLabel(record)}` : ""}
                  </span>
                </span>
                <span className="more-link">open →</span>
              </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">hookit coins</h2>
          <p className="section-note">coins launched on hookit. a coin is not a project page.</p>
        </div>
        {search.launchError ? <p className="status">the hookit launch list is unread.</p> : null}
        {search.launches.length === 0 ? (
          <p className="status">no hookit coin matches this search.</p>
        ) : (
          <div className="coin-list">
            {search.launches.map((coin) => (
              <Link className="coin-row" key={coin.address} href={coin.href}>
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
      </section>

      {search.collision ? (
        <p className="status">this ticker hits a project and hookit coins. each list stays apart.</p>
      ) : null}

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">listed apps</h2>
          <p className="section-note">names from inkonchain.com/apps. a listing is not a project page.</p>
        </div>
        {!search.listed?.length ? (
          <p className="status">no listed app matches this search.</p>
        ) : (
          <ul className="listed-grid">
            {search.listed.map((app) => (
              <li className="listed-card" key={app.name}>
                {app.href ? (
                  <Link href={app.href}>
                    <strong>{app.name}</strong>
                  </Link>
                ) : (
                  <strong>{app.name}</strong>
                )}
                <span className="status">{app.catalogued ? "has a project page" : "listed on ink"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
