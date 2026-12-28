import Link from "next/link";
import type { PageMeta } from "@/lib/api";
import { CoverArt } from "@/components/CoverArt";

export function ResearchCard({ page, latest = false }: { page: PageMeta; latest?: boolean }) {
  const tag = page.tag ?? "INK";
  return (
    <Link className="research-card card-lift" href={`/research/${page.slug}`}>
      {latest ? <span className="fresh-ink">fresh ink</span> : null}
      <CoverArt slug={page.slug} tag={tag} />
      <span className="research-card-body">
        <span className="tagline">
          {tag} · {page.updatedAt ?? "undated"}
        </span>
        <span className="card-title">{page.title}</span>
        {page.summary ? <span className="status">{page.summary}</span> : null}
        <span className="read-link">read →</span>
      </span>
    </Link>
  );
}
