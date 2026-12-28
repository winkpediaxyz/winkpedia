import { InkWord } from "@/components/InkWord";
import { ScanForm } from "@/components/ScanForm";
import { EXAMPLE } from "@/lib/example";
import { getHookitCoins } from "@/lib/api";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ScanPage() {
  const coins = await getHookitCoins("", 1);
  const coin = coins.coins[0];
  return (
    <>
            <header className="masthead">
        <p className="kicker">lookup</p>
        <h1>
          one ink <InkWord>contract</InkWord>
        </h1>
        <p className="lede">
          paste a contract. winkpedia answers with the project, the hookit coin, or says the address is not indexed.
          lookup does not invent a project from a ticker. the hookit reads are the factory and $hkt.
        </p>
      </header>
      <section className="section">
        <ScanForm />
        <div className="coin-list">
          <Link className="coin-row" href={`/scan/${EXAMPLE.factory}`}>
            <span className="coin-ticker">factory</span>
            <span>
              <strong>{EXAMPLE.factory}</strong>
              <span className="status">hookit factory v3. opens hookit.</span>
            </span>
            <span className="more-link">look up →</span>
          </Link>
          <Link className="coin-row" href={`/scan/${EXAMPLE.hkt}`}>
            <span className="coin-ticker">hkt</span>
            <span>
              <strong>{EXAMPLE.hkt}</strong>
              <span className="status">hookit protocol token. also listed as a hookit coin.</span>
            </span>
            <span className="more-link">look up →</span>
          </Link>
          {coin ? (
            <Link className="coin-row" href={`/scan/${coin.address}`}>
              <span className="coin-ticker">{coin.ticker || READ_UNAVAILABLE}</span>
              <span>
                <strong>{coin.address}</strong>
                <span className="status">newest hookit coin. a coin is not a project page.</span>
              </span>
              <span className="more-link">look up →</span>
            </Link>
          ) : (
            <p className="status">the hookit coin list is unread.</p>
          )}
        </div>
      </section>
    </>
  );
}
