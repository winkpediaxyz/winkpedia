import Link from "next/link";
import { docsHref, docsNeighbors, type DocsBlock, type DocsChapter as Chapter } from "@/lib/docs";

function Block({ block }: { block: DocsBlock }) {
  if (block.type === "p") return <p>{block.text}</p>;
  if (block.type === "h") return <h2>{block.text}</h2>;
  if (block.type === "ul") {
    return (
      <ul className="docs-list">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  if (block.type === "code") {
    return <pre className="docs-code mono">{block.text}</pre>;
  }
  if (block.type === "note") {
    return <p className="docs-note">{block.text}</p>;
  }
  if (block.type === "table") {
    return (
      <div className="docs-table-wrap">
        <table className="docs-table">
          <thead>
            <tr>
              {block.headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row.join("|")}>
                {row.map((cell, i) => (
                  <td key={`${row[0]}-${i}`} className={i === 0 ? "mono" : undefined}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <p className="docs-links">
      {block.items.map((item, i) => (
        <span key={item.href}>
          {i > 0 ? " · " : null}
          {item.external ? (
            <a href={item.href} rel="noreferrer">
              {item.label}
            </a>
          ) : (
            <Link href={item.href}>{item.label}</Link>
          )}
        </span>
      ))}
    </p>
  );
}

export function DocsChapter({ chapter }: { chapter: Chapter }) {
  const { prev, next } = docsNeighbors(chapter.slug);

  return (
    <article className="docs-chapter">
      <header className="masthead docs-masthead">
        <p className="kicker">{chapter.kicker}</p>
        <h1>{chapter.title}</h1>
        <p className="lede">{chapter.lede}</p>
      </header>
      <div className="docs-body">
        {chapter.blocks.map((block, i) => (
          <Block block={block} key={`${chapter.slug}-${i}`} />
        ))}
      </div>
      <nav className="docs-pager" aria-label="docs chapters">
        {prev ? (
          <Link className="button button-quiet" href={docsHref(prev.slug)}>
            {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link className="button" href={docsHref(next.slug)}>
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
