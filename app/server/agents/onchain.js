import { getBalance, getCode, getBlockByNumber, getTransaction, chainId, blockNumber } from "../rpc.js";

export const ONCHAIN_METHODS = new Set(["eth_chainId", "eth_blockNumber", "eth_getBalance", "eth_getCode", "eth_getBlockByNumber", "eth_getTransactionByHash"]);

export function isAddress(s) { return /^0x[0-9a-fA-F]{40}$/.test(s || ""); }
export function isTxHash(s) { return /^0x[0-9a-fA-F]{64}$/.test(s || ""); }

export async function runOnchainTask(task, { rpcUrl, expectedChainId, offline = {} } = {}) {
  if (!task || !task.kind) return { ok: false, error: "task kosong", code: "BAD_INPUT" };
  const cite = (method) => ({ source: "rpc", method, chainId: String(expectedChainId) });
  try {
    if (task.kind === "chain-status") {
      const rawId = offline.chainId ?? await chainId(rpcUrl);
      const rawBn = offline.blockNumber ?? await blockNumber(rpcUrl);
      if (rawId === null || rawId === undefined || rawBn === null) return { ok: false, error: "RPC tidak menjawab", code: "RPC_DOWN" };
      const id = BigInt(rawId), bn = BigInt(rawBn);
      return { ok: true, data: { chainId: id.toString(), blockNumber: bn.toString(), verified: id === BigInt(expectedChainId) }, citations: [cite("ink rpc"), cite("eth_blockNumber")] };
    }
    if (task.kind === "balance") {
      if (!isAddress(task.address)) return { ok: false, error: "address invalid", code: "BAD_INPUT" };
      const raw = offline.balance?.[task.address.toLowerCase()] ?? await getBalance(rpcUrl, task.address);
      if (raw === null || raw === undefined) return { ok: false, error: "balance unread", code: "RPC_DOWN" };
      const bal = BigInt(raw);
      return { ok: true, data: { address: task.address, wei: bal.toString(), eth: (Number(bal) / 1e18).toString() }, citations: [cite("eth_getBalance")] };
    }
    if (task.kind === "contract-check") {
      if (!isAddress(task.address)) return { ok: false, error: "address invalid", code: "BAD_INPUT" };
      const code = offline.code?.[task.address.toLowerCase()] ?? await getCode(rpcUrl, task.address);
      if (code === null || code === undefined) return { ok: false, error: "code unread", code: "RPC_DOWN" };
      return { ok: true, data: { address: task.address, isContract: code !== "0x", codeBytes: (code.length - 2) / 2 }, citations: [cite("eth_getCode")] };
    }
    if (task.kind === "latest-block") {
      const b = offline.block ?? await getBlockByNumber(rpcUrl, "latest");
      if (!b) return { ok: false, error: "block unread", code: "RPC_DOWN" };
      return { ok: true, data: { number: BigInt(b.number).toString(), timestamp: BigInt(b.timestamp).toString(), txCount: Array.isArray(b.transactions) ? b.transactions.length : 0, gasUsed: BigInt(b.gasUsed || "0x0").toString() }, citations: [cite("eth_getBlockByNumber")] };
    }
    if (task.kind === "tx") {
      if (!isTxHash(task.hash)) return { ok: false, error: "tx hash invalid", code: "BAD_INPUT" };
      const tx = offline.tx?.[task.hash.toLowerCase()] ?? await getTransaction(rpcUrl, task.hash);
      if (!tx) return { ok: false, error: "tx not found", code: "NOT_FOUND" };
      return { ok: true, data: { hash: tx.hash, from: tx.from, to: tx.to, valueWei: BigInt(tx.value || "0x0").toString(), blockNumber: tx.blockNumber ? BigInt(tx.blockNumber).toString() : null }, citations: [cite("eth_getTransactionByHash")] };
    }
    return { ok: false, error: `kind tak dikenal: ${task.kind}`, code: "BAD_INPUT" };
  } catch (e) {
    return { ok: false, error: e.message, code: e.code || "RPC_DOWN" };
  }
}
