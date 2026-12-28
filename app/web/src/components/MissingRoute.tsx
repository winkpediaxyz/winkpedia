import Link from "next/link";

export function MissingRoute({
  quietHref = "/",
  quietLabel = "back home",
}: {
  quietHref?: string;
  quietLabel?: string;
}) {
  return (
    <>
            <header className="masthead">
        <p className="kicker">missing</p>
        <h1>this page is not on winkpedia</h1>
        <p className="lede">the route does not exist. go back home, or open the catalog.</p>
      </header>
      <section className="section">
        <p className="hero-actions">
          <Link className="button" href="/">
            back home
          </Link>
          <Link className="button button-quiet" href={quietHref === "/" ? "/explore" : quietHref}>
            {quietHref === "/" ? "open the catalog" : quietLabel}
          </Link>
        </p>
      </section>
    </>
  );
}
