import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { recoverMessageAddress } from "viem";
import { classifyOwnerCall, ethCall, getCode } from "./rpc.js";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const claimsFile = () => process.env.CLAIMS_FILE || join(ROOT, "data", "catalog", "claims.json");
const ADDR = /^0x[a-fA-F0-9]{40}$/;
const OWNER_SELECTOR = "0x8da5cb5b";
const INK_CHAIN_ID = 57073;

function codeBytes(code) {
  return typeof code === "string" && code.startsWith("0x") ? (code.length - 2) / 2 : 0;
}

export function claimMessage({ wallet, name, docs, site, contracts }) {
  const list = [...contracts].map((item) => String(item).toLowerCase()).sort().join(",");
  return [
    "winkpedia claim",
    "chain ink",
    `wallet ${String(wallet).toLowerCase()}`,
    `name ${String(name).trim()}`,
    `docs ${String(docs).trim()}`,
    `site ${String(site || "").trim()}`,
    `contracts ${list}`,
  ].join("\n");
}

function loadClaims() {
  const file = claimsFile();
  if (!existsSync(file)) return { claims: [] };
  try {
    const raw = JSON.parse(readFileSync(file, "utf8"));
    return { claims: Array.isArray(raw.claims) ? raw.claims : [] };
  } catch {
    return { claims: [] };
  }
}

let claimsLock = Promise.resolve();

function withClaimsLock(work) {
  const run = claimsLock.then(work, work);
  claimsLock = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function saveClaims(store) {
  const file = claimsFile();
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(store, null, 2)}\n`);
  renameSync(tmp, file);
}

function cleanContracts(input) {
  const rows = Array.isArray(input) ? input : String(input || "").split(/[\s,]+/);
  const out = [];
  for (const row of rows) {
    const address = String(row || "").trim();
    if (!address) continue;
    if (!ADDR.test(address)) return { ok: false, error: "each contract must be a 20-byte hex address" };
    const lower = address.toLowerCase();
    if (!out.includes(lower)) out.push(lower);
  }
  if (!out.length) return { ok: false, error: "at least one ink contract is required" };
  if (out.length > 12) return { ok: false, error: "a claim can name at most 12 contracts" };
  return { ok: true, contracts: out };
}

async function readSubmittedOwners({ contracts, wallet, rpcUrl }) {
  const reads = [];
  for (const contract of contracts) {
    try {
      const code = await getCode(rpcUrl, contract);
      if (code === null) {
        reads.push({ contract, read: "unread", live: false });
        continue;
      }
      const bytes = codeBytes(code);
      if (bytes <= 0) {
        reads.push({ contract, read: "not live", live: false });
        continue;
      }
      const call = await ethCall(rpcUrl, contract, OWNER_SELECTOR);
      const ownerRead = classifyOwnerCall(call);
      if (ownerRead.read !== "ok") {
        reads.push({ contract, read: ownerRead.read, live: true });
        continue;
      }
      reads.push({ contract, read: "ok", live: true, owner: ownerRead.owner, match: ownerRead.owner === wallet });
    } catch {
      reads.push({ contract, read: "unread", live: false });
    }
  }
  return reads;
}

export async function submitClaim(body, { rpcUrl }) {
  const chain = body?.chain ?? body?.chainId ?? INK_CHAIN_ID;
  if (String(chain) !== String(INK_CHAIN_ID)) {
    return { ok: false, error: "this claim is ink only. other chains stay on the roadmap." };
  }
  const wallet = String(body?.wallet || "").trim().toLowerCase();
  const name = String(body?.name || "").trim();
  const docs = String(body?.docs || "").trim();
  const site = String(body?.site || "").trim();
  const signature = String(body?.signature || "").trim();
  if (!ADDR.test(wallet)) return { ok: false, error: "wallet must be a 20-byte hex address" };
  if (name.length < 2 || name.length > 80) return { ok: false, error: "name must be 2 to 80 characters" };
  if (!/^https?:\/\/\S+$/i.test(docs)) return { ok: false, error: "docs must be an http url" };
  if (site && !/^https?:\/\/\S+$/i.test(site)) return { ok: false, error: "site must be an http url" };
  const parsed = cleanContracts(body?.contracts);
  if (!parsed.ok) return parsed;
  if (!/^0x[0-9a-fA-F]+$/.test(signature)) return { ok: false, error: "the wallet must sign the claim" };

  const message = claimMessage({ wallet, name, docs, site, contracts: parsed.contracts });
  let recovered = null;
  try {
    recovered = String(await recoverMessageAddress({ message, signature })).toLowerCase();
  } catch {
    return { ok: false, error: "the claim signature did not recover" };
  }
  if (recovered !== wallet) return { ok: false, error: "the claim signature does not match the wallet" };

  const owners = await readSubmittedOwners({ contracts: parsed.contracts, wallet, rpcUrl });
  const matches = owners.filter((row) => row.match);
  const unread = owners.filter((row) => row.read === "unread");
  if (!matches.length) {
    return {
      ok: false,
      error: unread.length === owners.length ? "owner() stayed unread on the submitted contracts" : "owner() did not name this wallet on the submitted contracts",
      owners,
    };
  }

  return withClaimsLock(() => {
    const store = loadClaims();
    const id = `claim-${Date.now().toString(36)}-${wallet.slice(2, 8)}`;
    const claim = {
      id,
      status: "pending review",
      chainId: INK_CHAIN_ID,
      wallet,
      name,
      docs,
      site: site || null,
      contracts: parsed.contracts,
      owners,
      matches: matches.map((row) => row.contract),
      createdAt: new Date().toISOString(),
      note: "a claim is not a catalog entry. an owner() match is not a partnership stamp. official docs and an rpc check are still required before a project page exists.",
    };
    store.claims.push(claim);
    try {
      saveClaims(store);
    } catch {
      return { ok: false, error: "the claim could not be stored" };
    }
    return { ok: true, claim };
  });
}
