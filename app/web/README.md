# Winkpedia web

Next.js site for winkpedia. Design tokens live in `DESIGN.md`.

## Routes

| Route | What it shows |
|---|---|
| `/` | builder record home |
| `/explore` | catalog search |
| `/project/[slug]` | one project record |
| `/hookit` | hookit coins, kept apart from the project |
| `/ships` | public releases that were read |
| `/scan` | contract lookup |
| `/agent` | ask the record |
| `/docs` | public handbook |
| `/developers` | public API and MCP |
| `/claim` | ask for a catalog page |
| `/research` | published pages |
| `/dapp` | live dashboard |
| `/methodology` | counting rules |
| `/registry` | launch soon until the address is set |

## Local

From `app/`:

```bash
node --watch --watch-path=server --watch-preserve-output server/index.js
pnpm --dir web dev
```

Open `http://localhost:3000`. The API defaults to `http://127.0.0.1:8787`.

Download Satoshi from Fontshare into `src/fonts/` before `pnpm dev` or `pnpm build`. See `src/fonts/README.md`.

## Checks

```bash
pnpm typecheck
pnpm build
```
