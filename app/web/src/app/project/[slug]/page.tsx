import Link from "next/link";
import { InkWord } from "@/components/InkWord";
import { MissingRoute } from "@/components/MissingRoute";
import { getHookitCoins, getProtocol } from "@/lib/api";
import { EXAMPLE } from "@/lib/example";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { activityLabel, formatShipDate, lastShipLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) return <MissingRoute quietHref="/explore" quietLabel="open the catalog" />;
  const read = await getProtocol(slug);
  if (read.missing) return <MissingRoute quietHref="/explore" quietLabel="open the catalog" />;
  const protocol = read.protocol;
  const launches = slug === EXAMPLE.slug ? await getHookitCoins("", 5) : null;

  return (
    <>
            {!protocol ? (
        <>
          <header className="masthead">
            <p className="kicker">protocol</p>
            <h1>
              record <InkWord>unread</InkWord>
            </h1>
            <p className="lede">the catalog did not answer. the record stays unread.</p>
          </header>
        </>
      ) : (
        <>
          <header className="masthead">
            <p className="kicker">{protocol.slug === EXAMPLE.slug ? "already integrated" : "builder record"}</p>
            <h1>
              {protocol.name} <InkWord>on ink</InkWord>
            </h1>
            <p className="lede">
              {protocol.summary}
              {protocol.slug === EXAMPLE.slug
                ? " hookit is already integrated. read the factory, $hkt, or a coin. trading stays on hookit."
                : " this page is a sourced read of the contracts, the public ships, and what is still unread. it is not a security audit."}
            </p>
          </header>
          <section className="stat-grid" aria-label="project checks">
            <div className="stat-card">
              <p className="stat-value">
                {protocol.contractsLive ?? READ_UNAVAILABLE}/{protocol.contractsTotal ?? READ_UNAVAILABLE}
              </p>
              <p className="stat-label">contracts live</p>
            </div>
            <div className="stat-card">
              <p className="stat-value stat-value-text">{activityLabel(protocol)}</p>
              <p className="stat-label">activity</p>
            </div>
            <div className="stat-card">
              <p className="stat-value stat-value-text">{protocol.lastShip ? protocol.lastShip.title : lastShipLabel(protocol)}</p>
              <p className="stat-label">last release</p>
            </div>
            <Link className="stat-card stat-card-accent card-lift" href="/explore">
              <p className="stat-label">back to the catalog</p>
              <p className="stat-feature">catalog →</p>
            </Link>
          </section>
          <section className="section">
            <div className="panel">
              <p className="note-title">the record</p>
              <dl className="facts">
                <dt>identity</dt>
                <dd>ink · {protocol.primary}</dd>
                <dt>site</dt>
                <dd>
                  <a href={protocol.site} rel="noreferrer">
                    {protocol.site}
                  </a>
                </dd>
                <dt>docs</dt>
                <dd>
                  <a href={protocol.docs} rel="noreferrer">
                    {protocol.docs}
                  </a>
                </dd>
                <dt>unread</dt>
                <dd>
                  {protocol.shipUnread?.length
                    ? protocol.shipUnread.map((item) => item.repo).join(", ")
                    : "no unread source in this read"}
                </dd>
                <dt>primary</dt>
                <dd className="mono">{protocol.primary}</dd>
              </dl>
            </div>
          </section>
          <section className="section">
            <div className="section-head">
              <h2 className="section-title">contracts</h2>
              <p className="section-note">checked on the public ink rpc</p>
            </div>
            <div className="coin-list contract-list">
              {protocol.contracts.map((item) => (
                <Link className="coin-row" key={item.address} href={`/scan/${item.address}`}>
                  <span className="coin-ticker">{item.name}</span>
                  <span>
                    <strong>{item.address}</strong>
                    <span className="status">
                      {item.read || READ_UNAVAILABLE}
                      {item.bytes ? ` · ${item.bytes} bytes` : ""}
                    </span>
                  </span>
                  <span className="more-link">open →</span>
                </Link>
              ))}
            </div>
          </section>
          <section className="section">
            <div className="section-head">
              <h2 className="section-title">releases</h2>
              <p className="section-note">only releases read from a public source</p>
            </div>
            {!protocol.ships?.length ? (
              <p className="status">
                {protocol.example
                  ? "this page is a live example. the contracts are live on ink. no public release was read, so this is a simulation of the live contracts, not a release."
                  : protocol.activity === "source read"
                    ? "the public source was read. no counted release was in that read."
                    : "no release source was read yet."}
              </p>
            ) : (
              <div className="coin-list">
                {protocol.ships.map((ship) => (
                  <a className="coin-row" key={ship.source} href={ship.source} rel="noreferrer">
                    <span className="coin-ticker">{ship.repo}</span>
                    <span>
                      <strong>{ship.title}</strong>
                      <span className="status">{formatShipDate(ship.at)}</span>
                    </span>
                    <span className="more-link">source →</span>
                  </a>
                ))}
              </div>
            )}
            {protocol.notes?.length ? (
              <ul className="source-list" style={{ marginTop: 18 }}>
                {protocol.notes.map((note) => (
                  <li className="source-card" key={note}>
                    {note}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
          {protocol.slug === EXAMPLE.slug ? (
            <section className="section">
              <div className="section-head">
                <h2 className="section-title">coins from the factory</h2>
                <p className="section-note">newest coins from the hookit launches api. a coin is not a project page.</p>
              </div>
              {!launches?.ok || !launches.coins.length ? (
                <p className="status">the hookit coin list is unread.</p>
              ) : (
                <div className="coin-list">
                  {launches.coins.map((coin) => (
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
              <p className="hero-actions" style={{ marginTop: 18 }}>
                <Link className="button" href="/hookit">
                  open the coin list
                </Link>
                <a className="button button-quiet" href="https://www.hookit.fun" rel="noreferrer">
                  trade on hookit
                </a>
              </p>
            </section>
          ) : null}
        </>
      )}
    </>
  );
}
