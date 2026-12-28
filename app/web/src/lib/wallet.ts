import { INK_CHAIN } from "./inkChain";

export const TARGET = INK_CHAIN;

export type Eip1193 = {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on?(event: string, listener: (...args: unknown[]) => void): void;
  removeListener?(event: string, listener: (...args: unknown[]) => void): void;
};

export type TxRequest = { from: string; to: string; value?: bigint; data?: string };

export class WrongNetworkError extends Error {
  constructor(public readonly actual: number) {
    super(`wallet is not on ${TARGET.name.toLowerCase()}. switch to ${TARGET.name.toLowerCase()}.`);
    this.name = "WrongNetworkError";
  }
}

const toHex = (n: number | bigint) => `0x${n.toString(16)}`;

export function getProvider(): Eip1193 | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { ethereum?: Eip1193 }).ethereum ?? null;
}

export async function readChainId(provider: Eip1193): Promise<number> {
  const raw = await provider.request({ method: "eth_chainId" });
  const chainId = Number.parseInt(String(raw), 16);
  if (!Number.isInteger(chainId)) throw new Error("wallet returned an unreadable network");
  return chainId;
}

export async function connect(provider: Eip1193): Promise<string> {
  const accounts = await provider.request({ method: "eth_requestAccounts" });
  if (!Array.isArray(accounts) || typeof accounts[0] !== "string") throw new Error("Wallet returned no account.");
  return accounts[0];
}

export async function switchToTarget(provider: Eip1193): Promise<void> {
  const chainId = toHex(TARGET.chainId);
  try {
    await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId }] });
  } catch (err) {
    if ((err as { code?: number }).code !== 4902) throw err;
    await provider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId,
          chainName: TARGET.name,
          nativeCurrency: { name: TARGET.currency, symbol: TARGET.currency, decimals: 18 },
          rpcUrls: [...TARGET.rpc],
          ...(TARGET.explorer.trim() ? { blockExplorerUrls: [TARGET.explorer.trim()] } : {}),
        },
      ],
    });
  }
  const now = await readChainId(provider);
  if (now !== TARGET.chainId) throw new WrongNetworkError(now);
}

export function utf8ToHex(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return `0x${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function walletErrorCode(err: unknown): number | null {
  if (!err || typeof err !== "object" || !("code" in err)) return null;
  const code = (err as { code?: unknown }).code;
  return typeof code === "number" ? code : null;
}

function walletErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object" && "message" in err) return String((err as { message: unknown }).message);
  return String(err ?? "");
}

function isUserRejected(err: unknown): boolean {
  const code = walletErrorCode(err);
  if (code === 4001 || code === 4100 || code === 4200 || code === 4900 || code === 4901) return true;
  return /reject|denied|cancel|user closed/i.test(walletErrorMessage(err));
}

function isParamOrderError(err: unknown): boolean {
  const code = walletErrorCode(err);
  if (code === -32602 || code === -32600) return true;
  return /invalid param|invalid argument|wrong.*order|expected.*address/i.test(walletErrorMessage(err));
}

export async function signMessage(provider: Eip1193, account: string, message: string): Promise<string> {
  const hex = utf8ToHex(message);
  try {
    const signed = await provider.request({ method: "personal_sign", params: [hex, account] });
    if (typeof signed === "string") return signed;
    throw new Error("wallet returned no signature.");
  } catch (err) {
    if (isUserRejected(err) || !isParamOrderError(err)) throw err;
    const signed = await provider.request({ method: "personal_sign", params: [account, hex] });
    if (typeof signed === "string") return signed;
    throw err;
  }
}

export async function sendGuarded(provider: Eip1193, tx: TxRequest): Promise<string> {
  const chainId = await readChainId(provider);
  if (chainId !== TARGET.chainId) throw new WrongNetworkError(chainId);
  const hash = await provider.request({
    method: "eth_sendTransaction",
    params: [{ from: tx.from, to: tx.to, data: tx.data, value: toHex(tx.value ?? 0n), chainId: toHex(TARGET.chainId) }],
  });
  if (typeof hash !== "string") throw new Error("Wallet returned no transaction hash.");
  return hash;
}
