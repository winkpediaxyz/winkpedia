export const NARRATIVE = {
  kicker: "ink builder record",
  heroLead: "the builder record on",
  heroAccent: "ink",
  heroWhy: "open a project. the page reads the contracts, the public ships, and what is still unread.",
  heroLede: "open a project. read the evidence.",
  ask: "search",
  read: "ask the record",
  productNote: "for people reading what a project shipped, and what the contracts show.",
  audienceTitle: "how to use it",
  audienceBody: "a ticker can point at more than one contract.",
  brainTitle: "how a page is made",
  brainNote: "the catalog reads public sources. a missing source stays named.",
  closingTitle: "the builder record on ink",
  closingBody: "open a project. read the evidence.",
  footer: "ink builder record",
  meta: "The builder record on Ink. Open a project. The page reads the contracts, the public ships, and what is still unread.",
} as const;

export const BRAIN_STEPS = [
  {
    tag: "name",
    title: "the contract is the name",
    body: "a ticker can point at more than one thing. the page uses the contract on ink.",
  },
  {
    tag: "lists",
    title: "each list keeps its own job",
    body: "projects, hookit coins, listed apps, and public releases stay on their own lists.",
  },
  {
    tag: "source",
    title: "the source sits on the page",
    body: "contracts are checked on the public ink rpc. releases come from the public source the catalog named.",
  },
  {
    tag: "gap",
    title: "a gap stays a gap",
    body: "if no public release was read, the page says so. a failed read stays unread.",
  },
] as const;
