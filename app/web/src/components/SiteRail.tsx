"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { RailIcon, type RailIconName } from "@/components/RailIcon";

const DESK: { href: string; label: string; icon: RailIconName; match: (path: string) => boolean }[] = [
  { href: "/", label: "home", icon: "home", match: (path) => path === "/" },
  { href: "/explore", label: "catalog", icon: "catalog", match: (path) => path === "/explore" || path.startsWith("/explore/") },
  {
    href: "/project/hookit",
    label: "hookit",
    icon: "hookit",
    match: (path) => path === "/project/hookit" || path === "/hookit" || path.startsWith("/hookit/"),
  },
  { href: "/ships", label: "releases", icon: "releases", match: (path) => path === "/ships" || path.startsWith("/ships/") },
  { href: "/scan", label: "lookup", icon: "lookup", match: (path) => path === "/scan" || path.startsWith("/scan/") },
  { href: "/agent", label: "ask", icon: "ask", match: (path) => path === "/agent" || path.startsWith("/agent/") },
  { href: "/docs", label: "docs", icon: "docs", match: (path) => path === "/docs" || path.startsWith("/docs/") },
];

const RECORD: { href: string; label: string; icon: RailIconName; match: (path: string) => boolean }[] = [
  { href: "/methodology", label: "methodology", icon: "methodology", match: (path) => path.startsWith("/methodology") },
  { href: "/developers", label: "developers", icon: "developers", match: (path) => path.startsWith("/developers") },
  { href: "/claim", label: "claim", icon: "claim", match: (path) => path.startsWith("/claim") },
  { href: "/research", label: "research", icon: "research", match: (path) => path === "/research" || path.startsWith("/research/") },
  { href: "/dapp", label: "dapp", icon: "dapp", match: (path) => path.startsWith("/dapp") },
  { href: "/registry", label: "registry", icon: "registry", match: (path) => path.startsWith("/registry") },
];

export function SiteRail({
  open = false,
  onNavigate,
}: {
  open?: boolean;
  onNavigate?: () => void;
}) {
  const path = usePathname() || "/";

  return (
    <aside className={`site-rail ${open ? "is-open" : ""}`} aria-label="winkpedia desk">
      <Link href="/" className="rail-brand" aria-label="winkpedia home" onClick={onNavigate}>
        <BrandMark />
      </Link>
      <nav aria-label="Desk">
        <p className="rail-label">desk</p>
        <ul className="rail-list">
          {DESK.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={item.match(path) ? "page" : undefined} onClick={onNavigate}>
                <RailIcon name={item.icon} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="rail-label">record</p>
        <ul className="rail-list">
          {RECORD.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={item.match(path) ? "page" : undefined} onClick={onNavigate}>
                <RailIcon name={item.icon} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
