import Link from "next/link";
import { getPage } from "@/lib/api";
import { CoverArt } from "@/components/CoverArt";
import { MissingRoute } from "@/components/MissingRoute";

export const dynamic = "force-dynamic";

export default async function ResearchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const read = await getPage(slug);
  if (read.missing) return <MissingRoute />;
  const page = read.page;
  const title = page?.title ?? "page unread";
  return (
    <>
            <article className="article">
        <header className="article-head">
          <p className="kicker">
            <Link href="/research">research</Link>
            {" / "}
            {page?.tag ?? "ink"}
          </p>
          {page?.tag ? (
            <p style={{ marginTop: 18 }}>
              <span className="pill-tag">{page.tag}</span>
            </p>
          ) : null}
          <h1>{title}</h1>
          {page?.summary ? <p className="lede">{page.summary}</p> : null}
          {page?.updatedAt ? <p className="tagline" style={{ marginTop: 18 }}>{page.updatedAt}</p> : null}
        </header>
        {page ? (
          <div className="article-cover">
            <CoverArt slug={page.slug} tag={page.tag} />
          </div>
        ) : null}
        {!page ? (
          <section className="section">
            <p className="error">{read.error ?? "backend offline"}.</p>
          </section>
        ) : (
          <div className="article-body">
            {(page.sections ?? []).map((s) => (
              <section className="section article-block" key={s.heading} aria-labelledby={s.heading}>
                <h2 id={s.heading}>{s.heading}</h2>
                <p>{s.body}</p>
              </section>
            ))}
            {page.sources?.length ? (
              <section className="section" aria-labelledby="sources">
                <h2 id="sources">sources</h2>
                <ul className="source-list">
                  {page.sources.map((s) => (
                    <li key={s} className="source-card mono">
                      {s.startsWith("http") ? (
                        <a href={s} rel="noreferrer">
                          {s}
                        </a>
                      ) : (
                        s
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        )}
        <p className="more-link">
          <Link href="/research">← back to research</Link>
        </p>
      </article>
    </>
  );
}
