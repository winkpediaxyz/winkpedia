import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { SiteNav } from "@/components/SiteNav";

export function SiteHeader({ tone = "cream" }: { tone?: "cream" | "blue" }) {
  return (
    <header className={`site-header ${tone === "blue" ? "on-blue" : "on-cream"}`}>
      <div className="header-row">
        <Link href="/" className="brand" aria-label="winkpedia home">
          <BrandMark tone={tone} />
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
