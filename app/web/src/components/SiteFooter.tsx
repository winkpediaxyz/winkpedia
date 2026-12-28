import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { NARRATIVE } from "@/lib/narrative";
import { X_HANDLE, X_URL } from "@/lib/social";

export function SiteFooter() {
  return (
    <footer className="footer">
      <Link href="/" className="footer-brand" aria-label="winkpedia home">
        <BrandMark />
      </Link>
      <span>© 2026 winkpedia · {NARRATIVE.footer}</span>
      <a href={X_URL} rel="noreferrer">
        {X_HANDLE}
      </a>
    </footer>
  );
}
