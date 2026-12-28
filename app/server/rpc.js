const UAS = [
  "winkpedia-agent/0.1",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class RpcError extends Error {
  constructor(msg, code = "RPC_ERROR") { super(msg); this.code = code; }
}

export async function rpcCall(url, method, params = [], { timeoutMs = 8000, retries = 2 } = {}) {
  if (!url || !method) throw new RpcError("rpcCall tanpa url/method", "BAD_INPUT");
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ua = UAS[Math.min(attempt, UAS.length - 1)];
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", "user-agent": ua },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (res.status === 403) { lastErr = new RpcError(`403 dari RPC (ua=${ua.slice(0, 20)}...)`, "HTTP_403"); continue; }
      if (!res.ok) { lastErr = new RpcError(`HTTP ${res.status}`, "HTTP_" + res.status); continue; }
      const body = await res.json();
      if (body.error) return { ok: false, error: body.error };
      return { ok: true, result: body.result };
    } catch (e) {
      lastErr = new RpcError(`rpc ${method} gagal: ${e.message}`, "NET");
      if (attempt < retries) await sleep(300 * 2 ** attempt);
    }
  }
  throw lastErr;
}

export async function chainId(url, opts) {
  const r = await rpcCall(url, "eth_chainId", [], opts);
  return r.ok ? BigInt(r.result) : null;
}
export async function blockNumber(url, opts) {
  const r = await rpcCall(url, "eth_blockNumber", [], opts);
  return r.ok ? BigInt(r.result) : null;
}
export async function getBalance(url, addr, opts) {
  const r = await rpcCall(url, "eth_getBalance", [addr, "latest"], opts);
  return r.ok ? BigInt(r.result) : null;
}
export async function getCode(url, addr, opts) {
  const r = await rpcCall(url, "eth_getCode", [addr, "latest"], opts);
  return r.ok && typeof r.result === "string" ? r.result : null;
}
export async function ethCall(url, to, data, opts) {
  const r = await rpcCall(url, "eth_call", [{ to, data }, "latest"], opts);
  if (!r.ok) return { ok: false, error: r.error };
  return typeof r.result === "string" ? { ok: true, result: r.result } : { ok: false, error: "eth_call returned no result" };
}

export function classifyOwnerCall(call) {
  if (!call?.ok) {
    const text = JSON.stringify(call?.error || "").toLowerCase();
    if (call?.error?.code === 3 || /revert|invalid opcode|out of gas|no data/.test(text)) {
      return { read: "no owner" };
    }
    return { read: "unread" };
  }
  if (typeof call.result !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(call.result)) {
    return { read: "no owner" };
  }
  const owner = `0x${call.result.slice(26)}`.toLowerCase();
  if (!owner || owner === "0x0000000000000000000000000000000000000000") return { read: "no owner" };
  return { read: "ok", owner };
}
export async function getBlockByNumber(url, tag = "latest", opts) {
  const r = await rpcCall(url, "eth_getBlockByNumber", [tag, false], opts);
  return r.ok ? r.result : null;
}
export async function getTransaction(url, hash, opts) {
  const r = await rpcCall(url, "eth_getTransactionByHash", [hash], opts);
  return r.ok ? r.result : null;
}
