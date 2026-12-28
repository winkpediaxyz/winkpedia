import { CoverArt } from "@/components/CoverArt";

export function PageBanner({ slug, tag, state }: { slug: string; tag?: string; state?: string }) {
  return (
    <div className="page-banner">
      <CoverArt slug={slug} tag={tag} state={state} />
    </div>
  );
}
