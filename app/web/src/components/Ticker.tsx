import Link from "next/link";

export function Ticker({ items }: { items: { href: string; label: string }[] }) {
  if (items.length === 0) return null;
  const filled = Array.from({ length: Math.max(8, items.length * 3) }, (_, i) => items[i % items.length]);
  const loop = [...filled, ...filled];
  return (
    <div className="tape-wrap">
      <div className="tape-bar">
        <span className="tape-label">INDEXED</span>
        <div className="tape-window">
          <div className="tape">
            {loop.map((item, i) => (
              <Link
                key={`${item.href}-${i}`}
                href={item.href}
                tabIndex={i >= filled.length ? -1 : undefined}
                aria-hidden={i >= filled.length ? true : undefined}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
