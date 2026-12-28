# Design

Source of truth for this app's look. Change the design here first, then the code.

Design read: follow the official Ink chain brand, because winkpedia launches on Ink. The brand kit
at docs.inkonchain.com is black and white with Ink purple as the accent, and the Ink face is Satoshi.
The page is white, type is black, and actions use Ink purple `#7132F5`. winkpedia keeps its own
single-eye wordmark. It does not borrow the Ink logo. The color is Ink, not chainink blue.
Character comes from one quiet job on the first screen, one type family, and the eye mark. It does
not copy Grok, Tesla, ChatGPT, Claude, the Ink site, or another research lab.
The public narrative is the ink builder record. The slogan is `the builder record on ink`.
The why line is `open a project. the page reads the contracts, the public ships, and what is still unread.`
The promise is `open a project. read the evidence.`
Home leads with that job. Search and lookup stay on the desk as tools. Counting rules live on methodology. Identity is the contract on ink,
never ticker alone. Public pages do not sell the product with a chain id. A project, a hookit coin, and a public release stay apart. A launch is
not a project. A github field on a launch is a claim until the source is read. A project with live
ink contracts and no public release is shown as a labeled live example. That example is a
simulation of the live contracts. It is not a counted release. A project page is a sourced read. It is not a security audit. Public pages do not stamp UNVERIFIED. A failed read stays unread. The site does not claim
to be an explorer, a launchpad, a trading desk, a radar of prices, a security auditor, or a first mover. Copy uses live
facts only. Public reads stay open and need no api key. Wallet connect uses Privy when
the privy app id is set. Until that id is set, the wallet panel says privy is not set and
connect uses the browser provider. Public pages do not print env names, local ports,
localhost, deploy keys, or repo file paths. Voice stays
lowercase, short, and spoken. Kickers stay lowercase. They are not transformed to uppercase.
Home does not stack caveats into the slogan. Home does not use
another lab's section titles.
Hookit is already integrated. It is a catalogued project with rpc-checked contracts and a public
release that was read. winkpedia reads the factory, `$HKT`, and the coins from hookit's public
launches api. Coins launched on the hookit factory stay hookit coins. Trading stays on
hookit. winkpedia does not launch, buy, or sell a coin. The hookit band shows the record: the project
page, the factory, `$HKT`, a live coin, and a search for `hookit` that keeps the project and the
coins apart. Other projects stay in the catalog. Public copy does not call hookit an example.
Public copy says hookit is already integrated. It does not claim hookit named winkpedia.

## Tokens

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#FFFFFF` | page background |
| `--soft` | `#F2ECFF` | secondary surfaces, quiet fills, accent word on the purple hero |
| `--ink` | `#000000` | primary text |
| `--mute` | `#3A3A40` | secondary text, captions |
| `--accent` | `#7132F5` | tags, links, card borders, brand word, primary buttons, hero fill |
| `--light` | `#F2ECFF` | accent word on the purple hero, quiet type on night or accent fields |
| `--card` | `#FFFFFF` | card surfaces |
| `--danger` | `#A1260D` | error text |
| `--edge` | `#7132F5` | card and control borders (same accent) |
| `--hair` | `#E4DCF5` | decorative divider lines only |
| `--night` | `#000000` | rules band and code surfaces |
| `--stamp` | `#C42B20` | latest-post stamp |

## Contrast

Ratios are recomputed by the gate (WCAG 2.1: text 4.5:1, large text 3:1, non-text UI 3:1).

| Foreground | Background | Kind |
|---|---|---|
| `--ink` | `--paper` | text |
| `--mute` | `--paper` | text |
| `--accent` | `--paper` | text |
| `--paper` | `--accent` | text |
| `--card` | `--accent` | text |
| `--accent` | `--card` | text |
| `--ink` | `--card` | text |
| `--mute` | `--card` | text |
| `--ink` | `--soft` | text |
| `--mute` | `--soft` | text |
| `--accent` | `--soft` | text |
| `--danger` | `--paper` | text |
| `--edge` | `--paper` | ui |
| `--hair` | `--paper` | decor |
| `--card` | `--night` | text |
| `--light` | `--night` | text |
| `--card` | `--stamp` | text |
| `--paper` | `--night` | ui |
| `--light` | `--accent` | text |
| `--card` | `--accent` | ui |

## Fonts

| Family | Role | Reason |
|---|---|---|
| Satoshi | body, headlines, nav, buttons, stat figures | official Ink typeface |
| Space Mono | addresses, hashes | metadata face |

## Shape and space

- Page background is `--paper`. Secondary panels may use `--soft`.
- The public site is a working desk, not a marketing stack. Every public page sits in the same shell: a left rail, a top bar, a live ink strip, then the page. The page stays `--paper`. Home is the desk for the ink builder record, not a dump of every catalog list. Home bands, in this order: the first screen, live proof, recent public ships, project records, listed apps that are not yet catalogued, hookit, then the close. The ticker collision, the full hookit launch list, and research stay on their own routes.
- The left rail stays on desktop. It carries the winkpedia mark, then the desk routes: home, catalog, hookit, releases, lookup, ask, docs. A second group holds methodology, developers, claim, research, dapp, and registry. Each route has its own line icon from `public/brand/rail/`. The icons are 18px, drawn in the same line weight as the eye mark, and they take the link color: `--ink` at rest, `--accent` on hover and on the current route. The current route uses `--accent` type on a `--soft` fill. The rail uses a 1px `--hair` right line. Small screens hide the rail and open the same routes from a menu button in the top bar.
- The top bar is sticky. It holds the persistent search, a live ink read, and the latest block when that read succeeds. It does not print a chain id. Search is the first object on every page. The search placeholder is `hookit, hkt, or 0x`. The left rail stays in view while the page scrolls.
- The live strip sits under the top bar. It runs real reads only: the live ink block, newest hookit coins, and recent public releases. A failed read stays unread. The strip moves slowly. Under `prefers-reduced-motion: reduce` the strip stays still and remains readable.
- The first screen and live proof form one opening block. The first screen is a compact desk masthead, not a billboard: slogan, why line, then two actions on one row. The slogan stays smaller than a landing display. The primary action opens hookit. The quiet sub button opens ask. Home section titles stay smaller than the slogan.
- Live proof is four equal stat cards under the first screen: projects, public releases that were read, listed apps, and hookit coins. Those cards use `--soft` fill and a 1px `--hair` border. A missing read stays unread. The figures are Satoshi. The labels are mono. The cards do not print a chain id. Hookit coins also stay on the hookit band and the hookit route.
- The hookit band is two panels of the same height. The left panel is hookit: name, live contract count, last public release, factory, and `$HKT`. The right panel lists newest hookit coins and keeps them labeled as coins. Trading stays on hookit.
- Home recent public ships is the running surface. It shows one latest public release per project from the last 30 days, newest first. Home project records list catalogued projects, with hookit first and labeled as already integrated. Each row names the activity read: `release read`, `live example`, `source read`, or `unread`.
- The research shelf stays off the home page. Hookit in the rail opens hookit.
- Cards: 1px solid `--hair`, radius 16px, white fill, no shadow. Purple is for actions, links, and the brand word.
- Controls: radius 999px (pills). Buttons are 52px tall with 26px horizontal padding, lowercase labels. Primary is filled `--accent` with `--card` type. Quiet sub buttons use `--soft` fill, a 1px `--edge` border, and `--accent` type, so the secondary action stays visible and distinct from the primary. Disabled keeps the pill, the `--edge` border, `--card` fill, and `--mute` type. Hover on a live primary button fills `--night`. Hover on a quiet button keeps `--soft` fill and uses `--ink` type. Inputs in a form row share the 52px button height and keep a 1px `--edge` border. Search is the first object in the top bar. The search placeholder is `hookit, hkt, or 0x`.
- 1px lines for dividers and card borders.
- The desk container fills the main column, max-width 1180px, padding `20px 24px 40px`. The rail is 232px on desktop.
- Type scale: 12 / 14 / 16 / 18 / 20. Display headings clamp from 36px to 68px. Lead headlines and section titles are Satoshi, weight 500. Headlines stay in one family. The accent word keeps Satoshi and uses `--accent`.
- Card grid: `repeat(auto-fill, minmax(min(300px, 100%), 1fr))`.
- Research covers: 5 / 2 editorial art, original to winkpedia. Each cover is one composed scene in this palette, with no flowchart labels, no UI mock bars, and no borrowed chainink images. Any eye on a cover uses the same line-drawn single-eye mark as the wordmark: open outline, iris, pupil, highlight, and upper lid.
- Latest ink and the research index show published pages only. Product destinations stay in the nav, the product band, and their own routes.
- Social cards live in `public/brand/`. They use Satoshi and the single-eye mark. Color is a composition of three fields: `--paper`, `--night`, and `--accent`. A card uses at least two of those fields. `--soft` is a quiet fill on paper or night. Purple is a field, a mark, or an accent word. It is not only a thin stripe on a white card. Cards do not all share one white layout. Type on `--night` or `--accent` is `--paper` or `--light`. Update cards read live catalog figures. A failed read stays unread. Public brand cards do not print a chain id. The dex card names catalogued exchange projects only. The mark, lockup, and social cards ship as SVG, PNG, and JPG where the format fits. Favicon stays ICO. Apple icon stays PNG. Favicon and apple icon sit on `--paper` with the purple single-eye mark, matching the site mark. The opening film lives at `public/brand/opening-1920x1080.mp4`. It is at least 30 seconds, 16:9, and sells the builder record: open a project, read the evidence. The film moves: kinetic type, a live desk read, and the project record. It carries original audio. Title cards use the same three fields as the social cards: `--paper`, `--night`, and `--accent`. A title card uses at least two of those fields. Type on `--night` or `--accent` is `--paper` or `--light`. The live desk stays the site. Satoshi and the single-eye mark stay. It does not print a chain id, invent a number, claim a first mover, or borrow another product's film, logo, or UI.
- Wordmark: one line-drawn eye plus `winkpedia` in Satoshi. The mark is a single open eye with an iris and a small highlight. It stays winkpedia's own and is not the Ink logo. On the white page the strokes use `--accent`.
- The hero accent word stays Satoshi, weight 500, and uses `--accent`. Section titles stay Satoshi. Docs titles stay one family and are not split into a second face.
- Subpages (catalog, releases, lookup, project, methodology, developers, claim, research, ask, dapp, registry, hookit, docs) open with a masthead, then the working surface. They do not open with a doodle banner.
- Article pages keep one 5 / 2 cover under the centered head.
- Nav labels: home opens `/`, catalog opens `/explore`, hookit opens `/project/hookit`, releases opens `/ships`, lookup opens `/scan`, ask opens `/agent`, docs opens `/docs`. The top bar action opens `/project/hookit` and reads `read hookit →`. Dapp is `/dapp`. The hookit coin index stays `/hookit`. Hookit is already integrated and the live coin index, not a second dapp and not a trading screen. Catalog is the project record list. Releases lists only public releases the catalog read. Lookup answers one Ink contract. Ask returns a cited builder read. Methodology, developers, and claim sit in the rail and docs. Claim is `/claim`.
- The hookit page opens with hookit: live contracts, last public release, factory, and `$HKT`. Then it lists coins from hookit's public launches api. Each row names the coin, the quote, and the contract, then opens `/hookit/[address]`. Search filters that live list. A failed list reads unread. winkpedia does not launch, buy, or sell a coin here. Published hookit contracts open lookup.
- A hookit coin page cites the launches api, then checks the token on the public Ink rpc: bytecode, name, symbol, and the factory `tokenLaunchId`. A mismatch or a failed read reads unread. Market figures, when shown, are labeled as hookit api reads. The trade path leaves for hookit. Contract addresses from hookit docs stay on the index, checked with `eth_getCode`.
- The research index opens with a masthead, then the published page cards. The cards keep their own covers. There is no index banner and no second copy of those page covers above the grid.
- The ask page opens with `ask the builder record`. It takes one question about ink projects, public ships, hookit coins, or chain facts. The brain returns a cited answer from the catalog, the knowledge base, the hookit launches api, and the public rpc, and names a missing source. A successful ask does not stamp verified. A pasted contract is looked up. It is not answered as a wallet balance unless the question asks for a balance.
- Suggested questions are real jobs: what hookit is, a hookit coin by address, the hookit factory, what is on ink, what tydro is, who shipped on ink, live chain status. The answer comes first as editorial paragraphs. The pipeline trace sits under the answer as the path that produced it. The ask placeholder is `what is the record for tydro / paste a hookit contract`.
- An answer names the asked fact. A project question returns the catalog entry and its sources. A hookit question names hookit as already integrated and the live hookit coin count when that read succeeds. A ticker question lists matching contracts and does not pick one. A question with no cited source says so and names the jobs the desk can answer.
- The same ask is available over mcp as winkpedia_ask. The desk names that tool. It does not invent a second agent. Hosted mcp is `POST /mcp` on the public site. Stdio mcp stays available for a local assistant.
- The dapp is the live dashboard. It shows whether the public rpc is on ink, the latest block, projects, hookit coins, public releases that were actually read, wallet state, and a registry summary. It does not print a chain id. Every figure comes from the rpc, the catalog api, the hookit launches api, or the configured contract address. No invented totals, charts, verified-builder counts, or activity. The dashboard also opens hookit: the project page, the factory, and newest coins.
- Dapp columns: two equal panels. Wallet and registry titles sit inside the cards. Both cards stretch to the same height. Actions sit on the bottom edge of each card. Under those panels the dashboard shows an owner check, then the projects and the newest public releases the catalog actually read.
- The owner check reads `owner()` on catalogued contracts for the connected wallet. A match names the project and the contract. No match is not a partnership stamp. A listed app with no catalogued contract is not checked. A contract with no `owner()` reads no owner. A failed owner read stays unread. No owner and unread stay apart. The check does not publish a verified-builder count.
- Stat columns: equal cards in one row on desktop, two columns on tablet, one column on the smallest screens. Figures are Satoshi, weight 700. Labels are mono. A missing registry address reads `launch soon`. When the registry address is set, that figure switches to `live` and the contract address. On desktop the figure stays on one line and does not split mid-word. Home keeps live catalog figures from the api and one accent catalog card. A missing catalog read stays unread.
- Catalog opens with a masthead, a search field, then two lists kept apart: projects and hookit coins. The empty catalog names hookit as already integrated, offers that search, and lists hookit first. Each project row names the project, the primary contract, the activity read, and the last public release if one was read. `live example` stays labeled when the contracts are live and no public release was read. Each coin row names the coin, the ticker, and the contract, and opens the hookit coin page. Search never merges a coin into a project. A ticker that hits both lists stays on both lists. Search for `hkt` finds the hookit project through the named contract and the coins on the launch list. Listed apps stay on their own list.
- Releases opens with a masthead, then the public releases the catalog read, newest first, each with project, title, time, and source. A hookit release names hookit and opens `/project/hookit`. A chore, ci, docs, test, lint, merge, or AGENTS.md commit is not a counted release.
- Methodology names the counting rules: identity is the contract on ink, a listing is not a catalog entry, a launch is not a project, a live project with no public release is a labeled live example, an owner() match is an on-chain owner read and not a partnership stamp, a contract with no owner() is not unread, and no verified-builder count is published. Methodology does not sell the product with a chain id.
- Developers lists the public api and mcp tools. Public reads need no key. The owner check is a public read of `owner()` on catalogued contracts. The public site serves the same api under `/api` and the hosted mcp under `/mcp`. `/llms.txt` is the machine entry. CORS is open on `/api`, `/mcp`, `/health`, and `/llms.txt`. One contract read is `GET /api/catalog/record/:address` on ink. That read returns the builder record: found or not, activity, last ship with its source, contracts live, and unread. A read that is not on ink is rejected. Other chains stay on the roadmap.
- Claim is the path for a project to ask for a catalog page. The wallet signs the claim. The signed claim covers the wallet, the name, the official docs, the site, and the contracts. The desk reads `owner()` on the submitted contracts. A match is not a catalog entry and not a partnership stamp. The claim waits for review. A listing is not a catalog entry. Official docs and an rpc check are still required before a project page exists. A claim id is not a public read. The submit response is the receipt. A stored claim stays on disk across a restart.
- A project page is the builder record for that project. It cites the official docs, the site, the contracts checked on the public Ink rpc, and each public release with its source. The record names identity, contracts live, last public ship, and any unread source. Contract names stay on one line. Contracts that fail the rpc read unread. A catalogued address with no bytecode reads not live. Unread and not live stay apart. A missing slug shows the missing-route page. Source urls wrap inside the card. Section notes wrap and stay fully visible. The hookit project page is already integrated. It also lists newest coins from the live hookit launches api, kept as coins, and sends trading to hookit. The page does not claim a security audit.
- Lookup takes one Ink contract. A project contract opens that project. A hookit coin opens that coin page. An address with bytecode that is not in the catalog says it is not indexed. An address with no bytecode says it is not a contract. Lookup does not invent a project from a ticker. The lookup page offers the hookit factory, `$HKT`, and a live coin as the hookit reads. If a catalogued contract is also on the hookit launches list, lookup names both reads and keeps the project and the coin apart.
- Product cards stretch to the same height in their row.
- The registry is the contract page. It shows whether the public rpc is on ink, the latest block, deploy state, hash reads, and hash writes. It does not print a chain id. A missing contract reads `launch soon`. Writes stay closed until the address is set. A failed chain read reads `unread`.
- Registry facts and wallet sit in two equal columns. Hash check and write stay in stacked panels with the same button system. Form rows keep the field and the button on one line on desktop. The who-can-write note uses the same single-eye mark.
- Home opens with the slogan `the builder record on ink`, the why line `open a project. the page reads the contracts, the public ships, and what is still unread.`, and the two first-screen actions. Search stays in the top bar.
- Home recent public ships shows one latest public release per project from the last 30 days. A year-old release does not count as recent. Dates read as `25 dec 2026`, not a raw iso timestamp. Release cards clamp a long title to two lines and wrap a long package name.
- Project pages show the last public release title, or `live example` when the contracts are live and no public release was read. The example stays labeled as a simulation of the live contracts. They do not stamp `unknown` as a giant figure. A long last-release title uses a smaller figure so it stays inside the card. Stat labels stay short: `contracts live`, `status`, `last release`.
- Note titles on dapp, hookit, and registry stay Satoshi. Handwritten type stays off the public pages.
- The releases page is newest first.
- Home carries live figures from the catalog api: projects, public releases that were read, listed apps, and hookit coins. A missing read stays unread. No verified-builder count is published. Home does not print a chain id.
- Home carries a ship band: only public releases the catalog read from a public source. An empty release list stays empty.
- Home carries a project record table: catalogued projects with contract, live check, activity read, and last release or `live example`. On a narrow screen the table scrolls sideways and addresses wrap.
- Home carries a short listed band: apps named on ink that do not yet have a project page. A listing is not a catalog entry. The full listed grid stays on catalog.
- Home does not carry the ticker collision, the full hookit launch list, or the research cards. Those stay on catalog, hookit, and research.
- Copy uses live facts only. No invented proof, traction, token, trading record, verified-builder count, or first-mover claim.
- The hookit band on home shows the project and up to three newest coins. Those coins stay hookit coins.
- A short published list stays a short list. Empty grid slots are left empty.
- Docs is a handbook. `/docs` is the overview. Each chapter has its own route under `/docs/[slug]`. The chapter list covers start, product, reference, and about. Operate notes for local run, docker, deploy, and backtest stay in `tools/`, off the public site.
- Public docs describe the builder record, the public api, mcp, claim, and the contract. They do not document local ports, env tables, or deploy commands.
- The docs shell is two columns on desktop: a sticky chapter list on the left, the chapter on the right. The list sticks below the top bar, not under it. The list uses `--card` fill, a 1px `--hair` border, and 16px radius. The active chapter uses `--accent` type. A search field filters the list by title. An empty match stays empty.
- Each chapter opens with a masthead, then body blocks: paragraphs, lists, notes, command blocks, and tables. Tables sit on `--card` with a 1px `--hair` border. Command blocks use `--night` fill and `--card` type. Notes use `--soft` fill and a 1px `--hair` border.
- Prev and next links sit under the chapter. The chapter list scrolls inside its panel when the viewport is short. Small screens stack the chapter list above the chapter. The list stays fully available, and the panel keeps a capped height so the chapter stays reachable.
- A missing docs slug stays inside the docs shell. It does not invent a chapter.
- Docs copy uses repo facts only. There is no token, no revenue, no audit claim, and no market listing claim. A missing fact is named, never invented.
- Small screens keep the desk routes reachable from the top bar menu. The search control stays a filled `--accent` pill with `--card` type. Stat figures wrap inside the card instead of clipping. Suggested-question pills stay inside the card, including a long hookit address.
- A missing research slug shows the missing-route page. It does not invent an article titled with the slug. The same missing-route page is shown for a hookit address that is not a 40-character hex contract. The missing-route lede points home, not at the old research index.
- A render error stays on the same white page, with the winkpedia wordmark, a short lowercase note, and a pill back to home.
- A missing route stays on the same white page, with the winkpedia wordmark, a short lowercase note, and a pill back to home.
- The footer lists the winkpedia x account. The visible label is `@winkpedia_`. The link goes to `https://x.com/winkpedia_`. Small screens keep that link fully visible.

## Keep

- keep design-button-arrow: `read →` stays as the read affordance on cards.

## Motion

Card lift on hover, the latest-post stamp, a slow wink on the eye mark, and the live strip. All of these stop under `prefers-reduced-motion: reduce`.
