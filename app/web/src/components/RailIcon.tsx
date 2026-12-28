export type RailIconName =
  | "home"
  | "catalog"
  | "hookit"
  | "releases"
  | "lookup"
  | "ask"
  | "docs"
  | "methodology"
  | "developers"
  | "claim"
  | "research"
  | "dapp"
  | "registry";

export function RailIcon({ name }: { name: RailIconName }) {
  return <span className={`rail-icon rail-icon-${name}`} aria-hidden="true" />;
}
