import Link from "next/link";
import { InkWord } from "@/components/InkWord";

export default function MethodologyPage() {
  return (
    <>
            <header className="masthead">
        <p className="kicker">methodology</p>
        <h1>
          how a page <InkWord>is counted</InkWord>
        </h1>
        <p className="lede">
          winkpedia publishes the counting rules. a missing read stays unread. no verified-builder count is published.
        </p>
      </header>
      <section className="section">
        <div className="rule-grid">
          <div className="rule-card">
            <span className="rule-num">01</span>
            <h3>identity is the contract on ink</h3>
            <p className="status">a page is named by the contract on ink. a ticker alone does not pick a project.</p>
          </div>
          <div className="rule-card">
            <span className="rule-num">02</span>
            <h3>a listing is not a project page</h3>
            <p className="status">
              an app named on inkonchain.com/apps stays listed until official docs and rpc-checked contracts are stored.
            </p>
          </div>
          <div className="rule-card">
            <span className="rule-num">03</span>
            <h3>a launch is not a project</h3>
            <p className="status">
              hookit is already integrated. coins launched on the factory stay hookit coins. a github field on a launch
              is a claim until the source is read. $hkt is stored as a hookit contract and is also on the launches list.
            </p>
          </div>
          <div className="rule-card">
            <span className="rule-num">04</span>
            <h3>a missing release becomes a live example</h3>
            <p className="status">
              releases are counted only when a public source named by the catalog was read. a fork push is not a release. a
              chore, ci, docs, test, or AGENTS.md commit is not a counted release. a project with live ink contracts and no
              public release is shown as a labeled live example. that example is a simulation of the live contracts, not a
              release.
            </p>
          </div>
          <div className="rule-card">
            <span className="rule-num">05</span>
            <h3>a missing read stays unread</h3>
            <p className="status">a failed rpc or api read stays unread. the site does not fill a gap with zero or a guessed status.</p>
          </div>
          <div className="rule-card">
            <span className="rule-num">06</span>
            <h3>no verified-builder count</h3>
            <p className="status">the catalog publishes projects that were checked. it does not publish a verified-builder total.</p>
          </div>
          <div className="rule-card">
            <span className="rule-num">07</span>
            <h3>an owner match is not a partnership</h3>
            <p className="status">
              a connected wallet is checked against owner() on catalogued contracts. a match names the project and the
              contract. no match is not a partnership stamp. a contract with no owner() is not unread. a listed app with
              no catalogued contract is not checked.
            </p>
          </div>
          <div className="rule-card">
            <span className="rule-num">08</span>
            <h3>a project page is a sourced read</h3>
            <p className="status">
              the page names the contracts, the public ships, and any unread source. it is not a security audit.
            </p>
          </div>
          <div className="rule-card">
            <span className="rule-num">09</span>
            <h3>a claim is not a catalog entry</h3>
            <p className="status">
              a signed claim waits for review. an owner() match is not a partnership stamp. official docs and an rpc check
              are still required before a project page exists.
            </p>
          </div>
        </div>
        <p className="hero-actions" style={{ marginTop: 24 }}>
          <Link className="button" href="/explore">
            open the catalog
          </Link>
          <Link className="button button-quiet" href="/docs">
            read the handbook →
          </Link>
        </p>
      </section>
    </>
  );
}
