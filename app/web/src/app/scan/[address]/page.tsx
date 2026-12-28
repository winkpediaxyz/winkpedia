import Link from "next/link";
import { InkWord } from "@/components/InkWord";
import { MissingRoute } from "@/components/MissingRoute";
import { ScanForm } from "@/components/ScanForm";
import { scanCatalog } from "@/lib/api";
import { READ_UNAVAILABLE } from "@/lib/statusCopy";

export const dynamic = "force-dynamic";

const ADDR = /^0x[a-fA-F0-9]{40}$/;

export default async function ScanAddressPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  if (!ADDR.test(address)) return <MissingRoute quietHref="/scan" quietLabel="open lookup" />;
  const scan = await scanCatalog(address);

  return (
    <>
            <header className="masthead">
        <p className="kicker">lookup</p>
        <h1>
          contract <InkWord>read</InkWord>
        </h1>
        <p className="lede">{scan.note || "the scan reads the catalog, then the public ink rpc."}</p>
      </header>
      <ScanForm initial={address} />
      <section className="section">
        {!scan.ok ? (
          <p className="status">this scan is {scan.read || READ_UNAVAILABLE}.</p>
        ) : scan.kind === "protocol" && scan.protocol ? (
          <div className="panel">
            <p className="tagline">{scan.protocol.slug === "hookit" ? "already integrated" : "project"}</p>
            <h2>{scan.protocol.name}</h2>
            <p className="status">
              {scan.contractName} · {address}
            </p>
            <p className="hero-actions">
              <Link className="button" href={scan.href || `/project/${scan.protocol.slug}`}>
                open the project
              </Link>
              {scan.launch?.href ? (
                <Link className="button button-quiet" href={scan.launch.href}>
                  open the coin
                </Link>
              ) : null}
            </p>
          </div>
        ) : scan.kind === "launch" && scan.coin ? (
          <div className="panel">
            <p className="tagline">hookit coin</p>
            <h2>
              {scan.coin.name || "unnamed"} · {scan.coin.ticker || READ_UNAVAILABLE}
            </h2>
            <p className="status">a coin is not a project page. {address}</p>
            <p className="hero-actions">
              <Link className="button" href={scan.href || `/hookit/${scan.coin.address}`}>
                open the coin
              </Link>
              <Link className="button button-quiet" href="/project/hookit">
                open hookit
              </Link>
            </p>
          </div>
        ) : (
          <div className="panel">
            <p className="tagline">{scan.kind === "unindexed" ? "not indexed" : "not a contract"}</p>
            <h2>{scan.kind === "unindexed" ? "winkpedia has not catalogued this contract" : "this address has no bytecode"}</h2>
            <p className="status">
              {address}
              {scan.bytes ? ` · ${scan.bytes} bytes` : ""}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
