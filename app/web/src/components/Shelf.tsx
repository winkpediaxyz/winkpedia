import Link from "next/link";

export type ShelfItem = {
  href: string;
  title: string;
  spine?: string;
  tag: string;
  height: number;
};

const TONES = ["paper", "night", "card", "stamp", "accent"] as const;

export function Shelf({ items }: { items: ShelfItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="shelf-wrap">
      <p className="shelf-note hand">on the shelf</p>
      <div className="shelf-scroll">
        <div className="shelf" aria-label="winkpedia shelf">
          {items.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              className={`book book-${TONES[i % TONES.length]}`}
              style={{ ["--h" as string]: String(item.height) }}
              aria-label={item.title}
            >
              <span className="sp-band" aria-hidden="true" />
              <span className="sp-title hand" aria-hidden="true">
                {item.spine ?? item.title}
              </span>
              <span className="sp-tag mono" aria-hidden="true">
                {item.tag}
              </span>
              <span className="sp-band sp-band-b" aria-hidden="true" />
            </Link>
          ))}
        </div>
        <div className="plank" aria-hidden="true" />
      </div>
      <p className="shelf-cap mono">the winkpedia shelf · open a page</p>
    </div>
  );
}
