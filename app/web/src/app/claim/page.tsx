import type { Metadata } from "next";
import Link from "next/link";
import { ClaimForm } from "@/components/ClaimForm";
import { InkWord } from "@/components/InkWord";
import { WalletPanel } from "@/components/WalletPanel";

export const metadata: Metadata = {
  title: "claim · winkpedia",
  description: "ask for a catalog page on ink. the wallet signs. owner() is read. the claim waits for review.",
};

export default function ClaimPage() {
  return (
    <>
      <header className="masthead">
        <p className="kicker">claim</p>
        <h1>
          ask for a <InkWord>catalog page</InkWord>
        </h1>
        <p className="lede">
          connect a wallet, sign the claim, and name the official docs, the site, plus the ink contracts. owner() is read
          on those contracts. a match is not a catalog entry and not a partnership stamp. the claim waits for review.
        </p>
      </header>
      <section className="dash-grid">
        <WalletPanel note="the claim needs a wallet on ink. privy is used when the app id is set." />
        <div className="panel desk-panel">
          <p className="note-title">claim</p>
          <ClaimForm />
        </div>
      </section>
      <p className="hero-actions" style={{ marginTop: 24 }}>
        <Link className="button" href="/docs/claim">
          read the claim chapter
        </Link>
        <Link className="button button-quiet" href="/developers">
          open developers →
        </Link>
      </p>
    </>
  );
}
