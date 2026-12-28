"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
            <header className="masthead">
        <p className="kicker">error</p>
        <h1>this page failed to load</h1>
        <p className="lede">the desk stopped this view instead of guessing. reload, or go back home.</p>
      </header>
      <section className="section">
        <p className="hero-actions">
          <button type="button" className="button" onClick={() => reset()}>
            try again
          </button>
          <Link className="button button-quiet" href="/">
            back home
          </Link>
        </p>
      </section>
    </>
  );
}
