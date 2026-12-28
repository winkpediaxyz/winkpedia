import { ink } from "viem/chains";

export const PRIVY_APP_ID = (process.env.NEXT_PUBLIC_PRIVY_APP_ID || "").trim();
export const PRIVY_CLIENT_ID = (process.env.NEXT_PUBLIC_PRIVY_CLIENT_ID || "").trim();
export const privyConfigured = Boolean(PRIVY_APP_ID);

export const privyInkChain = ink;
export const PRIVY_ACCENT = "#7132F5";

export function parsePrivyChainId(raw: string | number | null | undefined): number | null {
  if (typeof raw === "number" && Number.isInteger(raw)) return raw;
  if (typeof raw !== "string" || !raw.trim()) return null;
  const value = raw.trim();
  if (value.startsWith("eip155:")) {
    const id = Number.parseInt(value.slice(7), 10);
    return Number.isInteger(id) ? id : null;
  }
  if (value.startsWith("0x")) {
    const id = Number.parseInt(value, 16);
    return Number.isInteger(id) ? id : null;
  }
  const id = Number.parseInt(value, 10);
  return Number.isInteger(id) ? id : null;
}
