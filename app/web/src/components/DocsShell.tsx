"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { DOCS, DOCS_GROUPS, docsHref } from "@/lib/docs";

export function DocsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () => (needle ? DOCS.filter((chapter) => chapter.title.includes(needle) || chapter.lede.toLowerCase().includes(needle)) : DOCS),
    [needle],
  );

  return (
    <div className="docs-shell">
      <aside className="docs-nav" aria-label="docs chapters">
        <label className="docs-search">
          <span className="mono">search chapters</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="api, token, hookit"
            autoComplete="off"
          />
        </label>
        {visible.length === 0 ? <p className="docs-empty">no chapter matches that search.</p> : null}
        {DOCS_GROUPS.map((group) => {
          const chapters = visible.filter((chapter) => chapter.group === group.id);
          if (chapters.length === 0) return null;
          return (
            <div className="docs-nav-group" key={group.id}>
              <p className="docs-nav-label mono">{group.label}</p>
              <ul>
                {chapters.map((chapter) => {
                  const href = docsHref(chapter.slug);
                  const active = pathname === href;
                  return (
                    <li key={chapter.slug}>
                      <Link href={href} aria-current={active ? "page" : undefined} className={active ? "is-active" : undefined}>
                        {chapter.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </aside>
      <div className="docs-main">{children}</div>
    </div>
  );
}
