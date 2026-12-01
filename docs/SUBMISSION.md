# Tawt, submission copy

Everything below is safe to paste into the Telegraph Hackathon Season II form. No em dashes, no invented numbers.

## Facts

| Item | Value |
| --- | --- |
| Hackathon | Telegraph Hackathon Season II |
| Track | Apps and Agents |
| Mission | 08, Commodities |
| Deadline | 1 December 2026, 23:59 UTC |
| Live site | https://tawt-plum.vercel.app |
| Live desk | https://tawt-plum.vercel.app/app |
| Docs | https://tawt-plum.vercel.app/docs |
| Repo | https://github.com/Logisite/tawt |
| Network | Ethereum Sepolia testnet, faucet USDC |
| Positions | paper, no dispatch, no trading |
| Cross submission | none |

## One liner

Tawt buys commodity trade intelligence through Telegraph, then prints one paper trade card with the decision, the profit and loss, and a receipt behind every input.

## Short description

A commodity desk does not fail because it lacks data. It fails because the data behind a decision is scattered, stale and unauditable. Tawt takes one proposed paper trade, plans the intelligence it needs, buys that intelligence through Telegraph under a hard budget, and returns a single trade card.

The card shows the composite signal, expected profit and loss, the exact cost of the intelligence, profit and loss per dollar of intelligence, and an escalation status. Every finding carries a receipt hash and a signal hash that a third party can verify at the Telegraph devnode.

Five modules feed the one card: route and cargo, weather and physical risk, counterparty and compliance, price and spread, and power and compute. Missing fields stay NO QUOTE. They are never filled in.

## What Telegraph is used for

Fourteen paid calls across five modules in the last live run, all routed through the Telegraph engine API. The desk plans the call list from the trade input, caps each call at $0.01, refuses the run if the budget cannot cover the plan, and stops when the budget is spent. Every paid call writes a payment row and a receipt hash to the ledger.

Signal hashes verify at `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`. The Verify button in the app proxies that endpoint and shows the raw response unedited.

## Why it is an agent

It is not a dashboard. It plans its own purchase list under a budget, executes it, tolerates partial failure, scores the answers it actually received, and returns a decision. When a required field is missing the module reports NO QUOTE and the card says so. The operator never sees a filled in number that was not bought.

## Proof of a real purchase

Latest run: `417431ea-9eab-4c06-a832-6bc3e1f84b5`

| Field | Value |
| --- | --- |
| Paid calls | 14 |
| Payment rows | 7 |
| Signal hashes recorded | 7 |
| Intelligence spend | $0.07 of a $0.50 budget |
| Composite signal | 50 |
| Expected paper profit and loss | $665,000 |
| Profit and loss per intelligence dollar | $9,500,000 |
| Escalation | REJECT, counterparty clearance failed |

First three receipt hashes:

```
0xddb5a62aa52dd1a56b4fecbc6ca6bcbf833eaf4eb4acb93b466d17ebfbf47a96
0x08b1216990ce79953b3d71b3a33f51f681a754605334b5c5d8efdcdc7aa043a0
0x90d31654e3261b5ad426d0537125d1ba6c3f5fbbf1668473365158b94c090a64
```

## Disclosure

All purchases are on Telegraph testnet with faucet USDC. Positions are paper. No orders are sent to any market, no cargo is moved and no power is dispatched. No receipt, price or hash on the site is synthetic. Where the run did not return a field, the product shows NO QUOTE rather than a number.

## How to run it

```
pnpm install
cp .env.example .env.local     # Anjoman key in .env.local, server side only
pnpm dev
# http://localhost:3000/app
```

Checks: `pnpm test` (37 tests), `pnpm typecheck`, `pnpm build`.

## Demo

https://tawt-plum.vercel.app/app runs the desk live. `public/demo-desk.webm` is a 38 second recording of a live purchase and verification, with the long purchase wait cut. `public/receipts-loop.webm` is a 12 second loop of the receipt rail filling at 4x.

## Public updates

Three posts on three separate dates, each standing alone with a real artefact.

1. The problem and the decision math. A commodity desk decides on scattered, unauditable data. Screenshot of the empty desk and the five modules.
2. The first real run. Receipts, the $0.07 spend, one verified signal hash, and what the data actually said.
3. The shipped product. Live URL, repo, the trade card, and the profit and loss per dollar of intelligence.
