# Winkpedia app

Public builder record for Ink. Slogan: the builder record on ink. Open a project. The page reads the contracts, the public ships, and what is still unread. The ask pipeline answers one question with citations, or says the fact could not be confirmed.

## Layout

- `server/`: API: `/api/query`, `/api/chain/status`, `/api/pages`, `/api/catalog`, `/api/catalog/record`, `/mcp`
- `backtest/`: replay harness: `node backtest/run.mjs`
- `src/` `test/` `script/`: `WinkRegistry`
- `web/`: Next.js site
- `data/kb/` `data/pages/` `data/catalog/`: knowledge base, research pages, protocol records
- `docker/` `compose.yml`: API and web images, plus optional local anvil

## Run

Install once:

```bash
forge install foundry-rs/forge-std@v1.17.0 --no-git
npm ci --prefix server
pnpm --dir web install
```

Download Satoshi into `web/src/fonts/` before starting the site. See `web/src/fonts/README.md`.

Use two terminals.

Terminal 1:

```bash
node --watch --watch-path=server --watch-preserve-output server/index.js
```

Terminal 2:

```bash
pnpm --dir web dev
```

The site is `http://localhost:3000`. The API is `http://localhost:8787`.

Checks:

```bash
node backtest/run.mjs
node mcp/server.js
node mcp/selfcheck.mjs
forge test
```

## Docker

```bash
docker compose --profile web up --build
```

## Registry

WinkRegistry is launch soon. A mainnet deploy stays user gated. It needs `DEPLOYER_PRIVATE_KEY` and an explicit confirm. Do not put that key in a tracked file. Do not launch a winkpedia coin.
