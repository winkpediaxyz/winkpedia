import { getPages } from "@/lib/api";
import { ResearchCard } from "@/components/ResearchCard";
import { InkWord } from "@/components/InkWord";

export const dynamic = "force-dynamic";

export default async function ResearchIndex() {
  const pages = await getPages();
  return (
    <>
            <header className="masthead">
        <p className="kicker">all research</p>
        <h1>
          everything we&apos;ve <InkWord>inked</InkWord>
        </h1>
        <p className="lede">pages written by the agent pipeline, sources on every claim.</p>
      </header>
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">on the site</h2>
          <p className="section-note">pages written with a source on every claim</p>
        </div>
        {pages.length === 0 ? (
          <p className="status">no pages yet. the backend has not published any, or it is offline.</p>
        ) : (
          <div className="card-grid">
            {pages.map((p, i) => (
              <ResearchCard key={p.slug} page={p} latest={i === 0} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
