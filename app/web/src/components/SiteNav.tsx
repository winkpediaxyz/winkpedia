"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/explore", label: "catalog", match: (path: string) => path === "/explore" || path.startsWith("/explore/") },
  {
    href: "/project/hookit",
    label: "hookit",
    match: (path: string) => path === "/project/hookit" || path === "/hookit" || path.startsWith("/hookit/"),
  },
  { href: "/ships", label: "releases", match: (path: string) => path === "/ships" || path.startsWith("/ships/") },
  { href: "/scan", label: "lookup", match: (path: string) => path === "/scan" || path.startsWith("/scan/") },
  { href: "/agent", label: "ask", match: (path: string) => path === "/agent" || path.startsWith("/agent/") },
  { href: "/docs", label: "docs", match: (path: string) => path === "/docs" || path.startsWith("/docs/") },
];

export function SiteNav() {
  const path = usePathname() || "/";

  return (
    <nav aria-label="Site">
      <ul className="nav">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={item.match(path) ? "page" : undefined}>
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <Link className="pill" href="/project/hookit">
            read hookit →
          </Link>
        </li>
      </ul>
    </nav>
  );
}
