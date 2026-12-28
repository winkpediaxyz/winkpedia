import Link from "next/link";
import { InkWord } from "@/components/InkWord";
import { MissingRoute } from "@/components/MissingRoute";
import { getHookitCoin } from "@/lib/api";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";

export const dynamic = "force-dynamic";

const ADDR = /^0x[a-fA-F0-9]{40}$/;

function show(value: string | number | null | undefined) {
  return value === null || value === undefined || value === "" ? READ_UNAVAILABLE : String(value);
}

export default async function HookitCoinPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  if (!ADDR.test(address)) return <MissingRoute quietHref="/hookit" quietLabel="open the coin list" />;
  const read = await getHookitCoin(address);
  const coin = read.coin;
  if (!coin) {
    return (
      <>
                <header className="masthead">
          <p className="kicker">hookit coin</p>
          <h1>
            coin <InkWord>unread</InkWord>
          </h1>
          <p className="lede">{read.error ?? "this address is not on the hookit launches list."}</p>
        </header>
        <p className="hero-actions">
          <Link className="button" href="/hookit">
            back to the coin list
          </Link>
        </p>
      </>
    );
  }

  const chain = coin.chain;
  return (
    <>
            <header className="masthead">
        <p className="kicker">hookit coin</p>
        <h1>
          {coin.ticker || "coin"}, <InkWord>{coin.name || "unnamed"}</InkWord>
        </h1>
        <p className="lede">
          cited from the hookit launches api, then checked on the public ink rpc. trading stays on hookit. most tokens go
          to zero. this is not financial advice.
        </p>
      </header>

      <section className="stat-grid" aria-label="coin checks">
        <div className="stat-card">
          <p className="stat-value">{coin.ticker || READ_UNAVAILABLE}</p>
          <p className="stat-label">ticker from the hookit launches api</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{chain?.symbol || READ_UNAVAILABLE}</p>
          <p className="stat-label">symbol read from the token contract</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{coin.quoteAsset || READ_UNAVAILABLE}</p>
          <p className="stat-label">quote asset from the hookit launches api</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{read.verified ? "live" : READ_UNAVAILABLE}</p>
          <p className="stat-label">factory launch id checked on ink</p>
        </div>
      </section>

      <section className="section">
        <div className="panel">
          <p className="note-title">cited coin facts</p>
          <dl className="facts">
            <dt>address</dt>
            <dd className="mono">{coin.address}</dd>
            <dt>factory</dt>
            <dd className="mono">
              {coin.factory ? <Link href={`/scan/${coin.factory}`}>{coin.factory}</Link> : show(coin.factory)}
            </dd>
            <dt>launch id</dt>
            <dd className="mono">
              api {show(coin.launchId)} · contract {show(chain?.launchId)}
            </dd>
            <dt>pool</dt>
            <dd className="mono">{show(coin.poolId)}</dd>
            <dt>hook</dt>
            <dd className="mono">{show(coin.hooksAddress)}</dd>
            <dt>creator</dt>
            <dd className="mono">{show(coin.creator)}</dd>
            <dt>modules</dt>
            <dd>{coin.modules.length ? coin.modules.join(", ") : "none listed"}</dd>
            <dt>on-chain name</dt>
            <dd>
              {show(chain?.name)} · {chain?.live ? "contract live" : READ_UNAVAILABLE}
            </dd>
            <dt>market cap</dt>
            <dd>{coin.marketCap === null ? "not listed" : `${coin.marketCap.toLocaleString("en-US")} from the hookit launches api`}</dd>
            <dt>volume 24h</dt>
            <dd>{coin.volume24h === null ? "not listed" : `${coin.volume24h.toLocaleString("en-US")} from the hookit launches api`}</dd>
          </dl>
        </div>
      </section>

      <section className="section">
        <p className="hero-actions">
          <a className="button" href={coin.hookitUrl} rel="noreferrer">
            trade on hookit
          </a>
          <Link className="button button-quiet" href="/hookit">
            back to the coin list
          </Link>
          <Link className="button button-quiet" href="/project/hookit">
            open hookit
          </Link>
          <Link className="button button-quiet" href="/agent">
            ask a question →
          </Link>
        </p>
        <p className="status" style={{ marginTop: 16 }}>
          sources:{" "}
          <a href={coin.source} rel="noreferrer">
            hookit launches api
          </a>{" "}
          and the public ink rpc.
        </p>
      </section>
    </>
  );
}
