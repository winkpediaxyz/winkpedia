import { readProtocol, scanAddress } from "./catalog.js";

const INK_CHAIN_ID = 57073;

function activityOf(protocol) {
  if (protocol?.lastShip?.title || protocol?.activity === "release read") return "release read";
  if (protocol?.example || protocol?.activity === "live example") return "live example";
  if (protocol?.activity === "source read") return "source read";
  return "unread";
}

function unreadOf(protocol) {
  const unread = [];
  for (const contract of protocol?.contracts || []) {
    if (contract.read === "unread") {
      unread.push({ kind: "contract", name: contract.name, address: contract.address, read: "unread" });
    }
  }
  for (const row of protocol?.shipUnread || []) {
    unread.push({ kind: "ship", repo: row.repo, error: row.error, read: "unread" });
  }
  return unread;
}

export function rejectForeignChain(chain) {
  if (chain === undefined || chain === null || chain === "") return null;
  if (String(chain) === String(INK_CHAIN_ID)) return null;
  return {
    ok: false,
    found: false,
    chainId: INK_CHAIN_ID,
    error: "this record is ink only. other chains stay on the roadmap.",
  };
}

export async function readRecord({ address, rpcUrl, chain } = {}) {
  const foreign = rejectForeignChain(chain);
  if (foreign) return foreign;

  const scan = await scanAddress({ address, rpcUrl });
  if (!scan.ok) {
    return {
      ok: false,
      found: false,
      chainId: INK_CHAIN_ID,
      address: scan.address || address,
      error: scan.error || "record unread",
      read: scan.read || "unread",
    };
  }

  if (scan.kind === "protocol" && scan.protocol) {
    const read = scan.protocol.slug ? await readProtocol(scan.protocol.slug, { rpcUrl }) : { ok: false };
    const protocol = read.ok ? read.protocol : scan.protocol;
    const lastShip = protocol.lastShip
      ? { title: protocol.lastShip.title, at: protocol.lastShip.at, source: protocol.lastShip.source }
      : null;
    return {
      ok: true,
      found: true,
      chainId: INK_CHAIN_ID,
      address: scan.address,
      kind: "protocol",
      slug: protocol.slug,
      name: protocol.name,
      contractName: scan.contractName,
      activity: activityOf(protocol),
      contractsLive: protocol.contractsLive ?? 0,
      contractsTotal: protocol.contractsTotal ?? (protocol.contracts || []).length,
      lastShip,
      unread: unreadOf(protocol),
      href: scan.href,
      launch: scan.launch || null,
      note: scan.note || "a project page is a sourced read. it is not a security audit.",
    };
  }

  if (scan.kind === "launch" && scan.coin) {
    return {
      ok: true,
      found: true,
      chainId: INK_CHAIN_ID,
      address: scan.address,
      kind: "launch",
      name: scan.coin.name,
      ticker: scan.coin.ticker,
      activity: "unread",
      lastShip: null,
      contractsLive: scan.coin.chain?.live ? 1 : 0,
      contractsTotal: 1,
      unread: scan.coin.chain?.read === "unread" || (!scan.coin.chain?.read && !scan.coin.chain?.live)
        ? [{ kind: "contract", address: scan.address, read: "unread" }]
        : [],
      href: scan.href,
      note: "this address is a hookit coin. a coin is not a project page.",
    };
  }

  return {
    ok: true,
    found: false,
    chainId: INK_CHAIN_ID,
    address: scan.address,
    kind: scan.kind,
    activity: "unread",
    lastShip: null,
    contractsLive: scan.kind === "unindexed" ? 1 : 0,
    contractsTotal: scan.kind === "unindexed" ? 1 : 0,
    unread: scan.kind === "unindexed" ? [{ kind: "catalog", read: "unread" }] : [],
    href: null,
    bytes: scan.bytes,
    note: scan.note,
  };
}
