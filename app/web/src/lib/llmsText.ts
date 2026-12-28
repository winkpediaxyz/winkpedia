export const LLMS_TEXT = `# winkpedia

the builder record on ink.

open a project. the page reads the contracts, the public ships, and what is still unread.

a project page is a sourced read. it is not a security audit.
public reads need no key.
cors is open on /api, /mcp, /health, and /llms.txt.
a read that is not on ink is rejected. other chains stay on the roadmap.
the registry is launch soon.

## machine entry

- https://winkpedia.xyz/llms.txt
- https://winkpedia.xyz/developers
- https://winkpedia.xyz/docs/api
- https://winkpedia.xyz/docs/mcp
- https://winkpedia.xyz/docs/integrations
- https://winkpedia.xyz/docs/claim
- https://winkpedia.xyz/claim

## public api

the public site serves the same api under /api.

- GET https://winkpedia.xyz/api/catalog
- GET https://winkpedia.xyz/api/catalog/record/0x8098eD381d8145682618Eb2de779dB0d06d4050a
- GET https://winkpedia.xyz/api/catalog/protocols/hookit
- GET https://winkpedia.xyz/api/catalog/scan/0x8098eD381d8145682618Eb2de779dB0d06d4050a
- GET https://winkpedia.xyz/api/chain/status
- POST https://winkpedia.xyz/api/query

one contract read returns found or not, activity, last ship with its source, contracts live, and unread.

## hosted mcp

POST https://winkpedia.xyz/mcp

json-rpc tools include winkpedia_ask, winkpedia_record, winkpedia_catalog, winkpedia_scan, and winkpedia_owner.

## claim

a project can ask for a catalog page at https://winkpedia.xyz/claim.
the wallet signs the wallet, the name, the docs, the site, and the contracts.
the desk reads owner() on the submitted contracts.
a contract with no owner() is not unread.
a match is not a catalog entry and not a partnership stamp.
the claim waits for review.
a listing is not a catalog entry.
`;
