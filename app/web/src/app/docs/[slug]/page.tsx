import type { Metadata } from "next";
import Link from "next/link";
import { DocsChapter } from "@/components/DocsChapter";
import { InkWord } from "@/components/InkWord";
import { DOCS, getDocsChapter } from "@/lib/docs";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getDocsChapter(slug);
  if (!chapter) return { title: "docs · winkpedia" };
  return { title: `${chapter.title} · docs · winkpedia`, description: chapter.lede };
}

export function generateStaticParams() {
  return DOCS.filter((chapter) => chapter.slug !== "overview").map((chapter) => ({ slug: chapter.slug }));
}

export default async function DocsSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getDocsChapter(slug);
  if (!chapter) {
    return (
      <article className="docs-chapter">
        <header className="masthead docs-masthead">
          <p className="kicker">missing</p>
          <h1>
            this chapter is not in the <InkWord>handbook</InkWord>
          </h1>
          <p className="lede">the route does not exist. open the docs overview, or pick a chapter from the list.</p>
        </header>
        <p className="hero-actions">
          <Link className="button" href="/docs">
            open docs
          </Link>
        </p>
      </article>
    );
  }
  return <DocsChapter chapter={chapter} />;
}
