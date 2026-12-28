import { isAddress, isTxHash } from "./onchain.js";

const JOBS = [
  "what ink is",
  "the public rpc",
  "the explorer",
  "how to add ink to a wallet",
  "live ink status",
  "ink sepolia, a faucet, or a bridge",
  "a balance, contract, or transaction",
  "what hookit is",
  "a hookit coin by address",
  "what projects are on ink",
  "who shipped on ink",
  "a project such as hookit, tydro, nado, uniswap, or aero",
];

export function jobList() {
  return JOBS.join(", ");
}

export function classify(question) {
  const q = String(question || "").trim();
  const lower = q.toLowerCase();
  const words = q.split(/\s+/);
  const address = words.find(isAddress) || null;
  const hash = words.find(isTxHash) || null;
  const wantsTestnet = /sepolia|testnet/.test(lower);

  if (hash) return { name: "tx", address, hash, wantsTestnet };
  if (address && /contract|kode|code/.test(lower)) return { name: "contract", address, hash, wantsTestnet };
  if (address && /\b(hookit|hkt|coin|ticker|launch)\b/.test(lower)) return { name: "hookit-coin", address, hash, wantsTestnet };
  if (address && /\b(balance|saldo|eth)\b/.test(lower)) return { name: "balance", address, hash, wantsTestnet };
  if (address) return { name: "scan", address, hash, wantsTestnet };
  if (/latest block|blok terbaru/.test(lower)) return { name: "latest-block", address, hash, wantsTestnet };
  if (/explorer|blockscout/.test(lower)) return { name: "explorer", address, hash, wantsTestnet };
  if (/\b(status|live|height|tinggi)\b/.test(lower) || (/(\bblock\b|\bblok\b|\bnetwork\b)/.test(lower) && !/chain id|chainid/.test(lower))) {
    return { name: "chain-status", address, hash, wantsTestnet };
  }
  if (wantsTestnet && /faucet|test eth|dana tes/.test(lower)) return { name: "faucet", address, hash, wantsTestnet };
  if (/faucet/.test(lower)) return { name: "faucet", address, hash, wantsTestnet };
  if (wantsTestnet) return { name: "sepolia", address, hash, wantsTestnet };
  if (/metamask|wallet|rainbow|kraken wallet|add (ink|network)|tambah (jaringan|network)/.test(lower)) {
    return { name: "wallet", address, hash, wantsTestnet };
  }
  if (/\brpc\b/.test(lower)) return { name: "rpc", address, hash, wantsTestnet };
  if (/bridge|jembatan/.test(lower)) return { name: "bridge", address, hash, wantsTestnet };
  if (/chain id|chainid/.test(lower)) return { name: "chain-id", address, hash, wantsTestnet };
  if (/\bgas\b|currency|paid in eth/.test(lower)) return { name: "gas", address, hash, wantsTestnet };
  if (/\bhookit\b|\bhkt\b|hookit\.fun/.test(lower)) return { name: "hookit", address, hash, wantsTestnet };
  if (/winkpedia|pipeline|backtest|orchestrator|synthesizer/.test(lower)) return { name: "product", address, hash, wantsTestnet };
  if (/what is ink|apa itu ink|who (made|launched) ink|ink l2|superchain|op stack/.test(lower)) {
    return { name: "identity", address, hash, wantsTestnet };
  }
  if (/develop|foundry|hardhat|deploy a contract|mulai develop/.test(lower)) {
    return { name: "develop", address, hash, wantsTestnet };
  }
  return { name: "open", address, hash, wantsTestnet };
}
