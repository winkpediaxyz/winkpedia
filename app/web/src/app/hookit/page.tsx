import Link from "next/link";
import { InkWord } from "@/components/InkWord";
import { getHookitCoins, getHookitStatus, getProtocol } from "@/lib/api";
import { EXAMPLE } from "@/lib/example";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import { lastShipLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

const HKT = "0xcf010BA185Fd6ee6027b141e2C32614D673f8258";

function liveLabel(live?: boolean) {
  return live ? "live on ink" : READ_UNAVAILABLE;
}

export default async function HookitPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const [status, list, example] = await Promise.all([getHookitStatus(), getHookitCoins(query, 40), getProtocol(EXAMPLE.slug)]);
  const contracts = status.contracts;

  return (
    <>
            <header className="masthead">
        <p className="kicker">hookit</p>
        <h1>
          coins on <InkWord>hookit</InkWord>
        </h1>
        <p className="lede">
          hookit is already integrated. it launches coins on ink. winkpedia lists those coins from the public launches
          api, checks a coin on the public rpc, and sends the trade back to hookit. a coin is not a project page.
          winkpedia does not launch, buy, or sell.
        </p>
      </header>

      <section className="stat-grid" aria-label="hookit live checks">
        <div className="stat-card">
          <p className="stat-value">{status.verified ? "live" : READ_UNAVAILABLE}</p>
          <p className="stat-label">ink rpc</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{status.hkt?.symbol ?? READ_UNAVAILABLE}</p>
          <p className="stat-label">
            {status.hkt?.name ? `${status.hkt.name.toLowerCase()} token read from the contract` : "hkt token read"}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{typeof list.total === "number" ? String(list.total) : READ_UNAVAILABLE}</p>
          <p className="stat-label">coins listed by the hookit launches api</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{status.verified ? "live" : READ_UNAVAILABLE}</p>
          <p className="stat-label">published contracts checked with eth_getCode</p>
        </div>
      </section>
      {!status.verified || !list.ok ? (
        <p className="error" style={{ marginTop: 16 }}>
          hookit reads unavailable: {list.error ?? status.error ?? "backend offline"}.
        </p>
      ) : null}

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">already integrated</h2>
          <p className="section-note">hookit on ink. coins launched here stay coins.</p>
        </div>
        {!example.protocol ? (
          <p className="status">the hookit project read is unread.</p>
        ) : (
          <div className="home-example">
            <div className="home-example-card">
              <p className="tagline">already integrated</p>
              <h3>{example.protocol.name}</h3>
              <p className="status">{example.protocol.summary}</p>
              <dl className="facts">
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
                <Link className="button" href="/project/hookit">
                  open the project
                </Link>
              </p>
            </div>
            <div className="home-example-card">
              <p className="tagline">hookit coins</p>
              <h3>launched on the factory</h3>
              <p className="status">a coin is not a project page. trading stays on hookit.</p>
              {list.coins.length === 0 ? (
                <p className="status">the hookit coin list is unread.</p>
              ) : (
                <div className="coin-list">
                  {list.coins.slice(0, 3).map((coin) => (
                    <Link className="coin-row" key={coin.address} href={`/hookit/${coin.address}`}>
                      <span className="coin-ticker">{coin.ticker || READ_UNAVAILABLE}</span>
                      <span>
                        <strong>{coin.name || "unnamed"}</strong>
                        <span className="status">
                          {coin.quoteAsset || "quote unread"} · {coin.address}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              <p className="hero-actions">
                <a className="button button-quiet" href="https://www.hookit.fun" rel="noreferrer">
                  trade on hookit
                </a>
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">live coin list</h2>
          <p className="section-note">from the hookit launches api, newest first</p>
        </div>
        <form className="row" action="/hookit" method="get">
          <input className="input" type="search" name="q" defaultValue={query} placeholder="ticker, name, or address" aria-label="search hookit coins" />
          <button className="button" type="submit">
            search
          </button>
        </form>
        {list.coins.length === 0 ? (
          <p className="status" style={{ marginTop: 18 }}>
            {list.ok ? "no coin on this list matches that search." : "the coin list is unread."}
          </p>
        ) : (
          <div className="coin-list">
            {list.coins.map((coin) => (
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
      </section>

      <section className="section">
        <div className="panel">
          <p className="note-title">published contracts</p>
          <dl className="facts">
            <dt>$hkt</dt>
            <dd className="mono">
              <Link href={`/scan/${HKT}`}>{HKT}</Link> · {liveLabel(contracts?.hkt.live)}
            </dd>
            <dt>factory v3</dt>
            <dd className="mono">
              <Link href={`/scan/${contracts?.factory.address ?? "0x8098eD381d8145682618Eb2de779dB0d06d4050a"}`}>
                {contracts?.factory.address ?? "0x8098eD381d8145682618Eb2de779dB0d06d4050a"}
              </Link>{" "}
              · {liveLabel(contracts?.factory.live)}
            </dd>
            <dt>router v3</dt>
            <dd className="mono">
              <Link href={`/scan/${contracts?.router.address ?? "0x163e77A0Ac77dC88c918527038feac6E8AEB80E8"}`}>
                {contracts?.router.address ?? "0x163e77A0Ac77dC88c918527038feac6E8AEB80E8"}
              </Link>{" "}
              · {liveLabel(contracts?.router.live)}
            </dd>
            <dt>master hook v3</dt>
            <dd className="mono">
              <Link href={`/scan/${contracts?.hook.address ?? "0xCc3481b6Dbae518fb710447F8b0c6E67302F3ffF"}`}>
                {contracts?.hook.address ?? "0xCc3481b6Dbae518fb710447F8b0c6E67302F3ffF"}
              </Link>{" "}
              · {liveLabel(contracts?.hook.live)}
            </dd>
          </dl>
        </div>
      </section>

      <section className="section">
        <p className="hero-actions">
          <Link className="button" href="/project/hookit">
            open hookit
          </Link>
          <a className="button button-quiet" href="https://www.hookit.fun" rel="noreferrer">
            open hookit
          </a>
          <Link className="button button-quiet" href={`/hookit/${HKT}`}>
            read $hkt
          </Link>
          <Link className="button button-quiet" href="/research/hookit-launchpad">
            read the cited page
          </Link>
          <Link className="button button-quiet" href="/agent">
            ask a question →
          </Link>
        </p>
        <p className="status" style={{ marginTop: 16 }}>
          sources:{" "}
          <a href="https://www.hookit.fun/api/launches" rel="noreferrer">
            hookit launches api
          </a>
          ,{" "}
          <a href="https://www.hookit.fun/docs/integrations" rel="noreferrer">
            integrations
          </a>
          , and the public ink rpc. most tokens go to zero. this is not financial advice.
        </p>
      </section>
    </>
  );
}
