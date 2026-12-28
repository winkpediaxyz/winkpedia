# Winkpedia

the builder record on ink.

Open a project. The page reads the contracts, the public ships, and what is still unread. Search and lookup stay as tools. Hookit is already integrated. Coins launched on Hookit stay Hookit coins. Trading stays on Hookit. A project page is a sourced read, not a security audit.

The Winkpedia name and mark stay with the project. The code license is MIT.

## Links

- Site: [https://winkpedia.xyz](https://winkpedia.xyz)
- Developers: [https://winkpedia.xyz/developers](https://winkpedia.xyz/developers)
- API docs: [https://winkpedia.xyz/docs/api](https://winkpedia.xyz/docs/api)
- MCP docs: [https://winkpedia.xyz/docs/mcp](https://winkpedia.xyz/docs/mcp)
- Machine entry: [https://winkpedia.xyz/llms.txt](https://winkpedia.xyz/llms.txt)
- Claim: [https://winkpedia.xyz/claim](https://winkpedia.xyz/claim)
- X: [https://x.com/winkpedia_](https://x.com/winkpedia_)

## What is live

- Public site, public API under `/api`, hosted MCP at `POST /mcp`, and `/llms.txt`
- Public reads need no key. CORS is open.
- One contract read: `GET /api/catalog/record/:address`
- Claim path. A claim waits for review. A match is not a catalog entry.
- WinkRegistry is launch soon. The address is unset.
- No token. No SDK in this phase. No audit is claimed.

## Layout

- `app/web`: Next.js site
- `app/server`: API and ask pipeline
- `app/mcp`: stdio MCP
- `app/src` `app/test` `app/script`: WinkRegistry
- `app/data`: catalog, knowledge base, and published research pages
- `app/backtest`: replay harness
- `public`: brand assets, same folder as `app/web/public`

## Clone

```bash
git clone https://github.com/winkpediaxyz/winkpedia.git
cd winkpedia
```

Need Node 22, pnpm 10, and Foundry.

## Fonts

The site uses Satoshi. Those font files are not in this repository. Download Satoshi from [Fontshare](https://www.fontshare.com/fonts/satoshi) and place these files in `app/web/src/fonts/`:

- `Satoshi-Regular.woff2`
- `Satoshi-Medium.woff2`
- `Satoshi-Bold.woff2`

`pnpm --dir web dev` and `pnpm --dir web build` both need those files. The live site may self-host the face. This repository does not redistribute the font software.

## Run locally

Use two terminals.

```bash
cd app
forge install foundry-rs/forge-std@v1.17.0 --no-git
npm ci --prefix server
pnpm --dir web install
```

Terminal 1:

```bash
cd app
node --watch --watch-path=server --watch-preserve-output server/index.js
```

Terminal 2:

```bash
cd app
pnpm --dir web dev
```

The site is `http://localhost:3000`. The API is `http://localhost:8787`.

Copy `app/.env.example` to `app/.env` if you need local overrides. Leave `NEXT_PUBLIC_REGISTRY_ADDRESS` empty until a registry address is given. Leave Privy ids empty until a Privy app exists.

## Checks

```bash
cd app
forge test
node backtest/run.mjs
node --test server/test/pipeline.test.mjs
node mcp/selfcheck.mjs
pnpm --dir web typecheck
pnpm --dir web build
```

`pnpm --dir web build` needs the Satoshi files above.

## Docker

From `app/`:

```bash
docker compose --profile web up --build
```

The site is `http://localhost:3300`. The API is `http://localhost:8787`. The web image build needs the Satoshi files in `app/web/src/fonts/`.

## Status

| | |
|---|---|
| Site and API | live |
| Hosted MCP | live |
| Claim | waits for review |
| API key and SDK | not in this phase |
| WinkRegistry | launch soon |
| Token | none |
| Audit | none claimed |
