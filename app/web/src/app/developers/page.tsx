import Link from "next/link";
import { InkWord } from "@/components/InkWord";

const ROUTES = [
  ["GET", "/api/catalog", "project count, hookit coin count, public releases, listed apps"],
  ["GET", "/api/catalog/record/:address", "one builder record: activity, last ship, contracts live, unread"],
  ["GET", "/api/catalog/protocols", "projects with live contract checks"],
  ["GET", "/api/catalog/protocols/:slug", "one project"],
  ["GET", "/api/catalog/ships", "public releases read from public sources"],
  ["GET", "/api/catalog/search", "protocol, launch, and listed lists kept apart"],
  ["GET", "/api/catalog/listed", "apps named on inkonchain.com/apps"],
  ["GET", "/api/catalog/collisions", "one ticker across protocol and launch lists"],
  ["GET", "/api/catalog/scan/:address", "one ink contract"],
  ["GET", "/api/catalog/owner/:address", "owner() reads on catalogued contracts for one wallet"],
  ["POST", "/api/catalog/claims", "signed claim. waits for review. not a catalog entry"],
  ["POST", "/mcp", "hosted mcp json-rpc"],
];

const TOOLS = [
  ["winkpedia_ask", "ask the brain"],
  ["winkpedia_record", "read one builder record by contract"],
  ["winkpedia_catalog", "read the catalog overview"],
  ["winkpedia_search", "search the lists kept apart"],
  ["winkpedia_scan", "scan one ink contract"],
  ["winkpedia_owner", "read owner() on catalogued contracts"],
  ["winkpedia_listed", "list apps named on ink"],
  ["winkpedia_collisions", "show a ticker collision"],
  ["winkpedia_ships", "list public releases that were read"],
];

export default function DevelopersPage() {
  return (
    <>
      <header className="masthead">
        <p className="kicker">developers</p>
        <h1>
          public reads, <InkWord>no key</InkWord>
        </h1>
        <p className="lede">
          the public site serves the same api under /api and the hosted mcp under /mcp. /llms.txt is the machine entry.
          public reads stay open. a read that is not on ink is rejected. other chains stay on the roadmap. the hookit
          reads are GET /api/catalog/record/0x8098eD381d8145682618Eb2de779dB0d06d4050a, GET
          /api/catalog/protocols/hookit, and GET /api/hookit/coins.
        </p>
      </header>
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">api</h2>
          <p className="section-note">json in, json out. a failed read stays unread. cors is open for public reads, including /llms.txt.</p>
        </div>
        <div className="table-wrap">
          <table className="record-table">
            <thead>
              <tr>
                <th>method</th>
                <th>path</th>
                <th>result</th>
              </tr>
            </thead>
            <tbody>
              {ROUTES.map((row) => (
                <tr key={row[1]}>
                  <td>{row[0]}</td>
                  <td className="mono">{row[1]}</td>
                  <td>{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">mcp</h2>
          <p className="section-note">hosted mcp is POST /mcp. stdio mcp stays available for a local assistant.</p>
        </div>
        <div className="table-wrap">
          <table className="record-table">
            <thead>
              <tr>
                <th>tool</th>
                <th>job</th>
              </tr>
            </thead>
            <tbody>
              {TOOLS.map((row) => (
                <tr key={row[0]}>
                  <td className="mono">{row[0]}</td>
                  <td>{row[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hero-actions" style={{ marginTop: 24 }}>
          <Link className="button" href="/docs/integrations">
            open the integrations chapter
          </Link>
          <Link className="button button-quiet" href="/claim">
            open claim →
          </Link>
        </p>
      </section>
    </>
  );
}
