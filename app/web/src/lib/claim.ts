export function claimMessage({
  wallet,
  name,
  docs,
  site,
  contracts,
}: {
  wallet: string;
  name: string;
  docs: string;
  site?: string;
  contracts: string[];
}) {
  const list = [...contracts].map((item) => item.toLowerCase()).sort().join(",");
  return [
    "winkpedia claim",
    "chain ink",
    `wallet ${wallet.toLowerCase()}`,
    `name ${name.trim()}`,
    `docs ${docs.trim()}`,
    `site ${(site || "").trim()}`,
    `contracts ${list}`,
  ].join("\n");
}
