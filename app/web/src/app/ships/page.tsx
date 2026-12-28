import { InkWord } from "@/components/InkWord";
import Link from "next/link";
import { getShips } from "@/lib/api";
import { EXAMPLE } from "@/lib/example";
import { formatShipDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ShipsPage() {
  const read = await getShips(40);

  return (
    <>
            <header className="masthead">
        <p className="kicker">releases</p>
        <h1>
          public <InkWord>ships</InkWord>
        </h1>
        <p className="lede">only releases a public source could confirm. newest first. hookit is already integrated.</p>
      </header>
      <section className="section">
        {!read.ok ? (
          <p className="status">the release list is unread.</p>
        ) : read.ships.length === 0 ? (
          <p className="status">the release sources are unread.</p>
        ) : (
          <div className="ship-grid">
            {read.ships.map((ship) => (
              <a className="ship-card card-lift" key={`${ship.source}-${ship.at}`} href={ship.source} rel="noreferrer">
                <p className="tagline">{ship.protocol === EXAMPLE.slug ? "already integrated" : ship.name}</p>
                <h3>{ship.title}</h3>
                <p className="status">
                  {ship.name} · {formatShipDate(ship.at)} · {ship.kind === "release" ? "github release" : ship.kind === "npm" ? "npm package" : ship.repo}
                </p>
                <span className="more-link">source →</span>
              </a>
            ))}
          </div>
        )}
        <p className="hero-actions" style={{ marginTop: 18 }}>
          <Link className="button" href="/project/hookit">
            open hookit
          </Link>
        </p>
      </section>
    </>
  );
}
