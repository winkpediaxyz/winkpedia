"use client";

import "./globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <>
          <header className="masthead">
            <p className="kicker">winkpedia</p>
            <h1>this page failed to load</h1>
            <p className="lede">the desk stopped this view instead of guessing. reload, or go back home.</p>
          </header>
          <section className="section">
            <p className="hero-actions">
              <button type="button" className="button" onClick={() => reset()}>
                try again
              </button>
              <a className="button button-quiet" href="/">
                back home
              </a>
            </p>
          </section>
        </>
      </body>
    </html>
  );
}
