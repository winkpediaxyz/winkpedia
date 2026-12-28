# Security

This is the author's review of the source. No third party has audited it. Nothing here is a certificate. No bug bounty is claimed.

## What the desk does

Public reads stay open and need no API key. CORS is open on `/api`, `/mcp`, `/health`, and `/llms.txt`.

A failed RPC read stays unread. An empty question returns 400. Invalid JSON returns 400. An oversized body returns 413. A missing research slug does not invent a page.

A claim needs a recovered wallet signature and an `owner()` match. A match is not a catalog entry and not a partnership stamp. The claim waits for review.

WinkRegistry writes stay closed without an owner wallet and a set address. The registry is launch soon. The address is unset.

## What this repository does not hold

No deploy key. No Privy secret. No GitHub token. `.env` stays local.

`DEPLOYER_PRIVATE_KEY` is read from the environment only, and only for a user-gated mainnet deploy. Do not set that key on a public host.

Satoshi font files are not in this repository. Download them from Fontshare before a local run or build.

## Reproduce

```bash
cd app
forge install foundry-rs/forge-std@v1.17.0 --no-git
forge test
node backtest/run.mjs
node --test server/test/pipeline.test.mjs
node mcp/selfcheck.mjs
```
