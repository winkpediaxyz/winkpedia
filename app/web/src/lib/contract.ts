import abi from "./abi/WinkRegistry.json";

type AbiEntry = { type: string; name?: string };

export const WINK_ABI: readonly AbiEntry[] = abi;

export const WINK_FUNCTIONS: readonly string[] = WINK_ABI.filter((entry) => entry.type === "function").map(
  (entry) => entry.name ?? "",
);

export const REGISTRY_ADDRESS = (process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || "").trim() || null;
export const REGISTRY_PENDING = "launch soon";

const pad32 = (hex: string) => hex.replace(/^0x/, "").padStart(64, "0");

export function encodeIsRegistered(contentHash: string): string {
  return "0x27258b22" + pad32(contentHash);
}

export function encodeEntryCount(): string {
  return "0x0cbb0f83";
}

export function encodeRegister(contentHash: string, slug: string): string {
  const bytes = new TextEncoder().encode(slug);
  const words = Math.ceil(bytes.length / 32);
  const data = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("").padEnd(words * 64, "0");
  return "0xcf2d31fb" + pad32(contentHash) + pad32("40") + pad32(bytes.length.toString(16)) + data;
}
