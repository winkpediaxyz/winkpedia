export type DocsGroup = "start" | "product" | "reference" | "about";

export type DocsBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "code"; text: string }
  | { type: "note"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "links"; items: { href: string; label: string; external?: boolean }[] };

export type DocsChapter = {
  slug: string;
  title: string;
  group: DocsGroup;
  kicker: string;
  lede: string;
  blocks: DocsBlock[];
};

export const DOCS_GROUPS: { id: DocsGroup; label: string }[] = [
  { id: "start", label: "start" },
  { id: "product", label: "product" },
  { id: "reference", label: "reference" },
  { id: "about", label: "about" },
];

export const DOCS: DocsChapter[] = [
  {
    slug: "overview",
    title: "overview",
    group: "start",
    kicker: "docs",
    lede: "winkpedia is the builder record on ink. open a project. the page reads the contracts, the public ships, and what is still unread.",
    blocks: [
      {
        type: "p",
        text: "these pages document the product, the api, and the contract. counting rules live on methodology.",
      },
      { type: "h", text: "how to use it" },
      {
        type: "p",
        text: "anyone reading a project on ink. the product is built for people who need the contract, the public ship, the unread gap, and a cited answer without opening every tool by hand.",
      },
      { type: "h", text: "what is live" },
      {
        type: "ul",
        items: [
          "the public catalog of projects, hookit coins, and public releases that were read",
          "hookit already integrated, with coins kept apart",
          "catalog, lookup, ask, and project pages that read like a builder record",
          "published research pages for ink, the pipeline, and hookit",
          "the agent desk and POST /api/query",
          "the live dapp dashboard for ink, catalog, wallet, owner check, and registry state",
          "the hookit launch index, with trade left on hookit.fun",
          "the public api under /api, hosted mcp under /mcp, and /llms.txt",
          "one contract read that returns the builder record",
          "claim, a signed request for a catalog page that waits for review",
        ],
      },
      { type: "h", text: "what is not live" },
      {
        type: "ul",
        items: [
          "winkregistry is launch soon. after the contract address is set, the site switches to the live contract.",
          "there is no winkpedia token.",
          "privy is not set. wallet connect uses the browser provider until the privy app id is set.",
          "there is no revenue in this phase.",
          "no audit is claimed.",
          "mainnet deploy stays user gated.",
          "other chains stay on the roadmap. this phase is ink.",
        ],
      },
      {
        type: "note",
        text: "these docs describe the product as it stands. they do not claim a market listing, a partnership, or a traction number.",
      },
      {
        type: "links",
        items: [
          { href: "/docs/getting-started", label: "getting started" },
          { href: "/docs/architecture", label: "architecture" },
          { href: "/docs/status", label: "honest status" },
        ],
      },
    ],
  },
  {
    slug: "getting-started",
    title: "getting started",
    group: "start",
    kicker: "start",
    lede: "open a project. hookit is already integrated.",
    blocks: [
      { type: "h", text: "read a project" },
      {
        type: "ul",
        items: [
          "open the catalog and search hookit. the project and the coins stay on separate lists",
          "open hookit for the contracts, the public ship, and any unread source",
          "paste the hookit factory on lookup to check one ink contract",
          "ask what hookit is, or who shipped on ink, on the agent desk. the answer cites the sources it used",
        ],
      },
      { type: "h", text: "first pages" },
      {
        type: "links",
        items: [
          { href: "/", label: "home" },
          { href: "/project/hookit", label: "hookit" },
          { href: "/hookit", label: "hookit coins" },
          { href: "/explore?q=hookit", label: "search hookit" },
          { href: "/scan/0x8098eD381d8145682618Eb2de779dB0d06d4050a", label: "hookit factory" },
          { href: "/agent", label: "agent desk" },
          { href: "/docs", label: "this handbook" },
        ],
      },
      {
        type: "note",
        text: "a missing page shows the missing-route page. a failed read stays unread. the site does not invent the fact.",
      },
    ],
  },
  {
    slug: "architecture",
    title: "architecture",
    group: "start",
    kicker: "start",
    lede: "one question enters the brain. the orchestrator builds the tasks. catalog, research, on-chain, and hookit reads run with concurrency capped at 3. the synthesizer writes the answer.",
    blocks: [
      { type: "h", text: "the brain" },
      {
        type: "p",
        text: "the brain is the current pipeline. observe reads the sources the question needs. recall pulls the cited notes. the gate rejects empty input and lists a failed source. write produces the cited answer. there is no stored memory of past asks in this phase.",
      },
      { type: "h", text: "pipeline" },
      {
        type: "p",
        text: "the orchestrator classifies the question, then builds tasks. the catalog reads projects, public releases, and contract lookups. research reads the cited notes. the on-chain agent queries ink for status, latest block, balance, contract code, or a transaction. a pasted contract is looked up. a hookit coin question reads the public launches api, then checks the token on ink. the synthesizer writes citations, or lists the failed source.",
      },
      { type: "h", text: "surfaces" },
      {
        type: "table",
        headers: ["surface", "path", "job"],
        rows: [
          ["home", "/", "builder record, live figures, public ships, project records, listed apps, hookit"],
          ["catalog", "/explore", "projects, hookit coins, and listed apps kept apart"],
          ["releases", "/ships", "counted public releases the catalog read from a public source"],
          ["lookup", "/scan", "one ink contract"],
          ["project", "/project/:slug", "one builder record: contracts, ships, unread sources"],
          ["methodology", "/methodology", "counting rules. no verified-builder count"],
          ["developers", "/developers", "public api and mcp. no key"],
          ["claim", "/claim", "signed request for a catalog page. waits for review"],
          ["research", "/research", "published pages with sources"],
          ["agent", "/agent", "one question, cited answer, pipeline trace"],
          ["dapp", "/dapp", "live dashboard for ink, catalog, wallet, owner check, registry state"],
          ["registry", "/registry", "hash reads and owner writes"],
          ["hookit", "/hookit", "live launch index. trade stays on hookit"],
          ["docs", "/docs", "this handbook"],
        ],
      },
      { type: "h", text: "ink facts used by the product" },
      {
        type: "table",
        headers: ["fact", "value", "source"],
        rows: [
          ["network", "ink", "public ink rpc"],
          ["gas", "ETH", "ink docs"],
          ["rpc", "https://rpc-gel.inkonchain.com", "ink docs"],
          ["explorer", "https://explorer.inkonchain.com", "ink docs, cited on /research/ink-network"],
        ],
      },
      {
        type: "note",
        text: "ink facts in the product come from the public rpc or from cited ink docs.",
      },
    ],
  },
  {
    slug: "research",
    title: "research",
    group: "product",
    kicker: "product",
    lede: "the research index lists published pages only. each page keeps its sources.",
    blocks: [
      {
        type: "p",
        text: "three pages are on the site: ink-network, winkpedia-pipeline, and hookit-launchpad. the index does not invent extra pages to fill a grid.",
      },
      {
        type: "table",
        headers: ["slug", "title"],
        rows: [
          ["ink-network", "ink network, the verified facts"],
          ["winkpedia-pipeline", "how the pipeline proves itself"],
          ["hookit-launchpad", "hookit, the ink launchpad"],
        ],
      },
      {
        type: "p",
        text: "GET /api/pages lists the set. GET /api/pages/:slug returns one page. a missing slug shows the missing-route page. it does not invent an article titled with the slug.",
      },
      {
        type: "links",
        items: [
          { href: "/research", label: "open research" },
          { href: "/research/ink-network", label: "ink network" },
        ],
      },
    ],
  },
  {
    slug: "agent",
    title: "agent",
    group: "product",
    kicker: "product",
    lede: "the ask page takes one question. start with what hookit is. the brain returns a cited answer from the catalog and the other live sources. the same ask is available over mcp as winkpedia_ask.",
    blocks: [
      {
        type: "p",
        text: "suggested questions are real jobs: what hookit is, a hookit coin by address, the hookit factory, what projects are on ink, what tydro is, who shipped on ink, and live ink status. a question with no cited source says so and names the jobs the desk can answer.",
      },
      { type: "h", text: "jobs the desk can answer" },
      {
        type: "ul",
        items: [
          "what ink is",
          "the public rpc",
          "the explorer",
          "how to add ink to a wallet",
          "live ink status",
          "ink sepolia, a faucet, or a bridge",
          "a balance, contract, or transaction",
          "what hookit is",
          "a hookit coin by address",
          "the hookit factory",
          "what projects are on ink",
          "who shipped on ink",
          "a project such as hookit, tydro, nado, uniswap, or aero",
        ],
      },
      { type: "h", text: "fail closed" },
      {
        type: "ul",
        items: [
          "an empty question is rejected",
          "invalid json on POST /api/query returns 400",
          "a source that fails is listed, never paraphrased into the answer",
          "the verified flag is set only when every task succeeded and citations exist",
        ],
      },
      {
        type: "code",
        text: 'POST /api/query\n{ "question": "what is ink" }',
      },
      {
        type: "links",
        items: [{ href: "/agent", label: "open the agent desk" }],
      },
    ],
  },
  {
    slug: "dapp",
    title: "dapp",
    group: "product",
    kicker: "product",
    lede: "the dapp is the live dashboard. every figure comes from the public rpc, the catalog api, or the configured contract address.",
    blocks: [
      {
        type: "p",
        text: "the dashboard shows whether ink is live, the latest block, projects, hookit coins, public releases that were read, wallet state, an owner check, and a registry summary. it does not invent totals, charts, verified-builder counts, or activity. a missing registry address reads launch soon.",
      },
      {
        type: "ul",
        items: [
          "wallet connect uses privy when the privy app id is set. until then, connect uses the browser provider",
          "a wallet that is not on ink is rejected",
          "reads do not need a wallet",
          "the owner check reads owner() on catalogued contracts for the connected wallet. a match is not a partnership stamp. a contract with no owner() is not unread",
          "writes stay closed until the registry address is set",
        ],
      },
      {
        type: "links",
        items: [{ href: "/dapp", label: "open the dapp" }],
      },
    ],
  },
  {
    slug: "registry",
    title: "registry",
    group: "product",
    kicker: "product",
    lede: "winkregistry stores page hashes on ink. the contract is launch soon.",
    blocks: [
      {
        type: "p",
        text: "reads use the public rpc. writes need the owner wallet. the registry page stays open while the address is unset. a missing contract reads launch soon. a failed ink read reads unread.",
      },
      {
        type: "ul",
        items: [
          "register stores a content hash and a slug",
          "revoke marks an entry unregistered",
          "isRegistered returns false for a revoked hash",
          "ownership transfer is two steps: transferOwnership, then acceptOwnership",
        ],
      },
      {
        type: "note",
        text: "the registry address is empty in this phase. the contract stays launch soon until that address is set.",
      },
      {
        type: "links",
        items: [
          { href: "/registry", label: "open the registry" },
          { href: "/docs/contracts", label: "contract reference" },
        ],
      },
    ],
  },
  {
    slug: "hookit",
    title: "hookit",
    group: "product",
    kicker: "product",
    lede: "hookit is already integrated. it is the uniswap v4 launchpad on ink. winkpedia lists coins, checks them on the rpc, and sends the trade back to hookit.",
    blocks: [
      {
        type: "p",
        text: "hookit is already integrated. the project page is /project/hookit. the hookit page lists live coins from https://www.hookit.fun/api/launches. search filters that live list. a coin page checks bytecode, name, symbol, and the factory tokenLaunchId on the public ink rpc. a mismatch or a failed read reads unread. a coin is not a project. winkpedia does not launch, buy, or sell.",
      },
      { type: "h", text: "published hookit contracts" },
      {
        type: "table",
        headers: ["name", "address"],
        rows: [
          ["factory v3", "0x8098eD381d8145682618Eb2de779dB0d06d4050a"],
          ["HookitRouterV3", "0x163e77A0Ac77dC88c918527038feac6E8AEB80E8"],
          ["MasterLaunchHookV3", "0xCc3481b6Dbae518fb710447F8b0c6E67302F3ffF"],
          ["$HKT", "0xcf010BA185Fd6ee6027b141e2C32614D673f8258"],
        ],
      },
      {
        type: "p",
        text: "those addresses come from hookit docs and the published integrations file. the index checks them with eth_getCode. market figures, when shown, are labeled as hookit api reads.",
      },
      {
        type: "note",
        text: "hookit docs say most tokens go to zero, and that this is not financial advice. winkpedia does not add a price target or a partnership claim.",
      },
      {
        type: "links",
        items: [
          { href: "/project/hookit", label: "open hookit" },
          { href: "/hookit", label: "open the coin list" },
          { href: "https://www.hookit.fun", label: "hookit.fun", external: true },
          { href: "https://www.hookit.fun/docs", label: "hookit docs", external: true },
        ],
      },
    ],
  },
  {
    slug: "api",
    title: "api",
    group: "reference",
    kicker: "reference",
    lede: "the public api is json in, json out. public reads need no key. empty questions fail closed.",
    blocks: [
      {
        type: "p",
        text: "the public site serves the same api under /api. cors is open for public reads, including /llms.txt. a body larger than 100000 bytes returns 413. invalid json returns 400. a failed read stays unread. a read that is not on ink is rejected.",
      },
      {
        type: "table",
        headers: ["method", "path", "result"],
        rows: [
          ["GET", "/health", "ok, service name, timestamp"],
          ["GET", "/llms.txt", "machine entry for the builder record. cors is open"],
          ["GET", "/api/chain/status", "whether ink is live, plus the latest block, or unread"],
          ["GET", "/api/pages", "published page list"],
          ["GET", "/api/pages/:slug", "one page, or 404"],
          ["POST", "/api/query", "cited answer. empty question returns 400"],
          ["GET", "/api/hookit/status", "hookit contracts checked on ink"],
          ["GET", "/api/hookit/coins", "live launches list. q and limit are optional"],
          ["GET", "/api/hookit/coins/:address", "one coin, checked on ink"],
          ["GET", "/api/catalog", "project count, hookit coin count, public releases that were read"],
          ["GET", "/api/catalog/protocols", "projects with live contract checks"],
          ["GET", "/api/catalog/protocols/:slug", "one protocol record, or 404"],
          ["GET", "/api/catalog/ships", "counted ships read from public sources"],
          ["GET", "/api/catalog/search", "projects, hookit coins, and listed apps kept apart"],
          ["GET", "/api/catalog/listed", "apps named on inkonchain.com/apps"],
          ["GET", "/api/catalog/collisions", "one ticker across protocol and launch lists"],
          ["GET", "/api/catalog/scan/:address", "one ink contract"],
          ["GET", "/api/catalog/record/:address", "one builder record: activity, last ship with its source, contracts live, unread"],
          ["GET", "/api/catalog/owner/:address", "owner() reads on catalogued contracts. no owner and unread stay apart"],
          ["POST", "/api/catalog/claims", "signed claim. waits for review. not a catalog entry. the submit response is the receipt"],
        ],
      },
      { type: "h", text: "query body" },
      { type: "code", text: '{ "question": "what is ink" }' },
      {
        type: "p",
        text: "the response carries ok, verified, answer, citations, failed sources, and a pipeline trace. a failed rpc does not become a guessed network.",
      },
      { type: "h", text: "examples" },
      {
        type: "code",
        text: "GET /health\nGET /api/catalog\nGET /api/catalog/record/0x8098eD381d8145682618Eb2de779dB0d06d4050a\nGET /api/catalog/search?q=hookit\nGET /api/catalog/scan/0x8098eD381d8145682618Eb2de779dB0d06d4050a",
      },
    ],
  },
  {
    slug: "mcp",
    title: "mcp",
    group: "reference",
    kicker: "reference",
    lede: "hosted mcp is POST /mcp. stdio mcp stays available for a local assistant. empty questions fail closed.",
    blocks: [
      {
        type: "p",
        text: "the same ask that the agent desk uses is available as winkpedia_ask. winkpedia_record reads one contract. public catalog, scan, pages, chain status, owner, and hookit coin reads are also tools. public reads need no key.",
      },
      {
        type: "code",
        text: "POST /mcp\n{ \"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"tools/list\" }",
      },
      {
        type: "table",
        headers: ["tool", "job"],
        rows: [
          ["winkpedia_ask", "ask the builder record. question is required"],
          ["winkpedia_chain_status", "read whether ink is live, plus the latest block"],
          ["winkpedia_pages", "list published research pages"],
          ["winkpedia_page", "read one page by slug"],
          ["winkpedia_hookit_coins", "list live hookit coins. q and limit are optional"],
          ["winkpedia_hookit_coin", "read one hookit coin and check it on ink"],
          ["winkpedia_catalog", "read the public catalog overview"],
          ["winkpedia_protocols", "list projects"],
          ["winkpedia_protocol", "read one protocol record by slug"],
          ["winkpedia_record", "read one builder record by contract"],
          ["winkpedia_ships", "list public releases that were read"],
          ["winkpedia_search", "search projects and hookit coins"],
          ["winkpedia_scan", "scan one ink contract"],
          ["winkpedia_owner", "read owner() on catalogued contracts for one wallet"],
          ["winkpedia_listed", "list apps named on inkonchain.com/apps"],
          ["winkpedia_collisions", "show a ticker that hits a protocol and launch copies"],
        ],
      },
      {
        type: "note",
        text: "malformed json-rpc returns a parse error. the server does not invent a tool result.",
      },
    ],
  },
  {
    slug: "integrations",
    title: "integrations",
    group: "reference",
    kicker: "reference",
    lede: "other projects can read the ink builder record. public reads need no key.",
    blocks: [
      {
        type: "p",
        text: "the public site serves the api under /api and hosted mcp under /mcp. /llms.txt is the machine entry. cors is open for public reads, including /llms.txt. this phase is ink. other chains stay on the roadmap.",
      },
      { type: "h", text: "one contract read" },
      {
        type: "p",
        text: "GET /api/catalog/record/:address returns found or not, activity, last ship with its source, contracts live, and unread. a hookit coin stays a coin. an address that is not in the catalog stays unindexed.",
      },
      {
        type: "code",
        text: "GET /api/catalog/record/0x8098eD381d8145682618Eb2de779dB0d06d4050a",
      },
      { type: "h", text: "what a read is not" },
      {
        type: "ul",
        items: [
          "a project page is a sourced read. it is not a security audit",
          "a listing is not a catalog entry",
          "an owner() match is not a partnership stamp",
          "a claim waits for review. it does not publish a project page",
        ],
      },
      {
        type: "links",
        items: [
          { href: "/developers", label: "developers" },
          { href: "/docs/api", label: "api" },
          { href: "/docs/mcp", label: "mcp" },
          { href: "/claim", label: "claim" },
        ],
      },
    ],
  },
  {
    slug: "claim",
    title: "claim",
    group: "reference",
    kicker: "reference",
    lede: "a project can ask for a catalog page. the claim waits for review.",
    blocks: [
      {
        type: "p",
        text: "connect a wallet on ink, sign the claim, and name the official docs plus the contracts. the signature covers the wallet, the name, the docs, the site, and the contracts. the desk recovers the signature and reads owner() on the submitted contracts. a match is not a catalog entry and not a partnership stamp. a claim id is not a public read.",
      },
      {
        type: "ul",
        items: [
          "the wallet signs the wallet, the name, the docs, the site, and the contracts on ink",
          "owner() must name that wallet on at least one submitted contract",
          "the claim stays pending review",
          "official docs and an rpc check are still required before a project page exists",
        ],
      },
      {
        type: "note",
        text: "a listing is not a catalog entry. a claim does not publish a verified-builder count.",
      },
      {
        type: "links",
        items: [{ href: "/claim", label: "open claim" }],
      },
    ],
  },
  {
    slug: "contracts",
    title: "contracts",
    group: "reference",
    kicker: "reference",
    lede: "winkregistry is the product contract. solidity 0.8.26. it is launch soon on ink in this phase.",
    blocks: [
      {
        type: "p",
        text: "the contract stores page hashes. it does not hold funds. there is no token contract.",
      },
      {
        type: "table",
        headers: ["function", "access", "job"],
        rows: [
          ["register(bytes32,string)", "owner", "store a hash and slug, return the id"],
          ["revoke(uint256)", "owner", "mark an entry revoked"],
          ["isRegistered(bytes32)", "view", "true only when the hash is present and not revoked"],
          ["entryId(bytes32)", "view", "return the id and a found flag"],
          ["entryCount()", "view", "number of stored entries, including revoked"],
          ["getEntry(uint256)", "view", "return one entry"],
          ["owner()", "view", "current owner"],
          ["pendingOwner()", "view", "pending owner after a transfer start"],
          ["transferOwnership(address)", "owner", "start a two-step transfer"],
          ["acceptOwnership()", "pending owner", "finish the transfer"],
        ],
      },
      { type: "h", text: "events" },
      {
        type: "ul",
        items: ["PageRegistered", "PageRevoked", "OwnershipTransferStarted", "OwnershipTransferred"],
      },
      { type: "h", text: "errors" },
      {
        type: "ul",
        items: ["NotOwner", "NotPendingOwner", "ZeroAddress", "EmptyHash", "EmptySlug", "AlreadyRegistered", "UnknownEntry"],
      },
      { type: "h", text: "limits" },
      {
        type: "ul",
        items: [
          "content hash cannot be zero",
          "slug length must be 1 to 128 bytes",
          "a hash can be registered once",
          "the owner cannot be the zero address",
        ],
      },
      {
        type: "note",
        text: "no audit is claimed. a passing test is not a mainnet deploy.",
      },
    ],
  },
  {
    slug: "security",
    title: "security",
    group: "about",
    kicker: "about",
    lede: "the product fails closed. missing proof stays visible.",
    blocks: [
      {
        type: "ul",
        items: [
          "empty questions return 400",
          "invalid json returns 400",
          "oversized bodies return 413",
          "a failed rpc reads unread",
          "a missing research slug does not invent a page",
          "a hookit address that is not 40 hex characters shows the missing-route page",
          "registry writes stay closed without an owner wallet and a set address",
        ],
      },
      {
        type: "note",
        text: "no audit is claimed. no bug bounty is claimed.",
      },
    ],
  },
  {
    slug: "token",
    title: "token",
    group: "about",
    kicker: "about",
    lede: "winkpedia has no token. there is no ticker, no supply, and no listing.",
    blocks: [
      {
        type: "p",
        text: "this phase has no token and no revenue. the product does not launch a coin on hookit. $HKT is the hookit protocol token. it is not a winkpedia token.",
      },
      {
        type: "ul",
        items: [
          "no winkpedia contract address for a token",
          "no circulating supply",
          "no market cap",
          "no CoinMarketCap listing",
          "no revenue share",
        ],
      },
      {
        type: "note",
        text: "a later token would need a separate user-gated wallet action. these docs do not invent one.",
      },
    ],
  },
  {
    slug: "faq",
    title: "faq",
    group: "about",
    kicker: "about",
    lede: "short answers from the product. if a fact is missing, the answer stays unmarked.",
    blocks: [
      { type: "h", text: "what is winkpedia" },
      {
        type: "p",
        text: "the builder record on ink. open a project. the page reads the contracts, the public ships, and what is still unread. a project page is a sourced read, not a security audit.",
      },
      { type: "h", text: "does winkpedia have a token" },
      { type: "p", text: "no." },
      { type: "h", text: "is the registry on ink" },
      { type: "p", text: "launch soon. the address is unset. after the contract address is set, the registry page switches to the live contract." },
      { type: "h", text: "does winkpedia trade hookit coins" },
      { type: "p", text: "no. the coin page sends the trade to hookit.fun." },
      { type: "h", text: "where do ink facts come from" },
      {
        type: "p",
        text: "live ink status and the latest block come from the public ink rpc. published research cites ink docs.",
      },
      { type: "h", text: "why does a missing page not use a fake article" },
      {
        type: "p",
        text: "a missing research slug shows the missing-route page. the site does not invent an article titled with the slug.",
      },
      { type: "h", text: "how do i ask from cursor" },
      {
        type: "p",
        text: "post to /mcp, or enable the local winkpedia mcp server, then call winkpedia_ask. the same pipeline answers the agent desk.",
      },
    ],
  },
  {
    slug: "glossary",
    title: "glossary",
    group: "about",
    kicker: "about",
    lede: "terms used on the site and in these docs.",
    blocks: [
      {
        type: "table",
        headers: ["term", "meaning"],
        rows: [
          ["ink", "OP Stack layer 2 launched by Kraken, gas in ETH"],
          ["rpc", "the public ink endpoint used for live reads"],
          ["citation", "a source attached to a claim"],
          ["unread", "a live read did not come back. the product does not invent the fact"],
          ["no owner", "the contract answered. owner() is not on that contract"],
          ["receipt", "the sources and marks that stay with an answer"],
          ["brain", "the current pipeline: observe, recall, gate, write"],
          ["orchestrator", "the step that classifies a question and builds tasks"],
          ["synthesizer", "the step that writes the cited answer"],
          ["winkregistry", "the page-hash contract. launch soon until the address is set"],
          ["hookit", "uniswap v4 launchpad on ink. trading stays on hookit.fun"],
          ["$HKT", "hookit protocol token. not a winkpedia token"],
          ["mcp", "hosted mcp at /mcp, plus stdio for a local assistant"],
          ["record", "one contract read: activity, last ship, contracts live, and unread"],
          ["claim", "a signed request for a catalog page. it waits for review"],
          ["project", "a named project with official docs and contracts checked on ink"],
          ["hookit coin", "a coin launched on hookit. a coin is not a project page"],
          ["listed app", "a name from inkonchain.com/apps. a listing is not a project page"],
          ["release", "a source-backed change the catalog actually read"],
          ["live example", "a live ink project with no public release. a labeled simulation of the live contracts, not a release"],
          ["backtest", "fixture replay with threshold 1.000"],
        ],
      },
    ],
  },
  {
    slug: "status",
    title: "status",
    group: "about",
    kicker: "about",
    lede: "honest status for this phase. a live preview is not the same as launched, listed, or audited.",
    blocks: [
      {
        type: "table",
        headers: ["item", "status"],
        rows: [
          ["site and api", "live on the public preview"],
          ["research pages", "3 published pages"],
          ["agent and mcp", "live against the current brain. hosted mcp is POST /mcp"],
          ["catalog", "projects, hookit coins, listed apps, and public releases that were read"],
          ["record by contract", "GET /api/catalog/record/:address on ink"],
          ["claim", "signed request. waits for review. not a catalog entry"],
          ["hookit index", "reads the public launches api and checks ink"],
          ["api key and sdk", "not in this phase"],
          ["other chains", "roadmap"],
          ["winkregistry", "launch soon. address unset"],
          ["token", "none"],
          ["revenue", "none in this phase"],
          ["audit", "none claimed"],
          ["market listing", "none claimed"],
          ["mainnet deploy", "user gated"],
        ],
      },
      {
        type: "note",
        text: "risk: the agent can mis-synthesize. the mitigation is fail-closed answers, cited sources, and a backtest threshold of 1.000.",
      },
    ],
  },
  {
    slug: "roadmap",
    title: "roadmap",
    group: "about",
    kicker: "about",
    lede: "honest phases. a phase is done only when the public site can show it. no token. no revenue in this phase.",
    blocks: [
      { type: "h", text: "now" },
      {
        type: "p",
        text: "the public product is the builder record on ink. live today: projects with official docs and rpc-checked contracts, hookit coins kept apart, public releases only when a public source is read, listed apps kept apart, search, lookup, project pages, releases, methodology, developers, claim, public api under /api, hosted mcp, /llms.txt, and one contract read that returns the builder record.",
      },
      { type: "h", text: "next" },
      {
        type: "ul",
        items: [
          "voice and visual system. home leads with the job, not the counting rules.",
          "catalog depth. add a protocol only after official docs and an rpc check.",
          "record quality. project pages read like a research note.",
          "public preview that stays product-facing.",
        ],
      },
      { type: "h", text: "later" },
      {
        type: "ul",
        items: [
          "registry stays launch soon until the launched contract address is given.",
          "other chains. this phase stays ink.",
          "sdk after the public api and mcp are stable. not in this phase.",
          "mainnet deploy stays user gated.",
        ],
      },
      {
        type: "note",
        text: "out of this roadmap: a winkpedia coin, api keys, a verified-builder count, and a copied brand.",
      },
    ],
  },
  {
    slug: "links",
    title: "links",
    group: "about",
    kicker: "about",
    lede: "official product paths and the public sources these docs cite.",
    blocks: [
      {
        type: "links",
        items: [
          { href: "/", label: "winkpedia home" },
          { href: "/explore", label: "explore" },
          { href: "/scan", label: "scan" },
          { href: "/developers", label: "developers" },
          { href: "/claim", label: "claim" },
          { href: "/docs/integrations", label: "integrations" },
          { href: "/research", label: "research" },
          { href: "/agent", label: "agent" },
          { href: "/dapp", label: "dapp" },
          { href: "/registry", label: "registry" },
          { href: "/hookit", label: "hookit index" },
          { href: "https://x.com/winkpedia_", label: "@winkpedia_", external: true },
          { href: "https://docs.inkonchain.com", label: "ink docs", external: true },
          { href: "https://docs.inkonchain.com/general/network-information", label: "ink network information", external: true },
          { href: "https://explorer.inkonchain.com", label: "ink explorer, from ink docs", external: true },
          { href: "https://www.hookit.fun", label: "hookit", external: true },
          { href: "https://www.hookit.fun/docs", label: "hookit docs", external: true },
        ],
      },
    ],
  },
];

export function docsHref(slug: string) {
  return slug === "overview" ? "/docs" : `/docs/${slug}`;
}

export function getDocsChapter(slug: string) {
  return DOCS.find((chapter) => chapter.slug === slug) ?? null;
}

export function docsNeighbors(slug: string) {
  const index = DOCS.findIndex((chapter) => chapter.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? DOCS[index - 1] : null,
    next: index < DOCS.length - 1 ? DOCS[index + 1] : null,
  };
}
