# Tawt

**Tawt buys physical trade intelligence through Telegraph, then returns a paper trade card with expected profit and loss, the exact cost of the intelligence, and a receipt behind every input.**

One desk, one proposed trade, five connected modules. The buyer sees the decision, the evidence and the price of that evidence together.

- Live site: https://tawt-plum.vercel.app
- Public repo: https://github.com/Logisite/tawt
- Live desk: https://tawt-plum.vercel.app/app
- Docs: https://tawt-plum.vercel.app/docs

- Hackathon: Telegraph Hackathon Season II
- Track: Apps and Agents
- Mission: 08, Commodities
- Deadline: 1 December 2026, 23:59 UTC
- Network: Ethereum Sepolia testnet, faucet USDC, paper positions only

## What the desk does

The operator submits a proposed paper trade: commodity, route, counterparty, volume, entry and expected exit. Tawt buys the inputs needed to judge it.

- **Route and cargo:** port congestion, vessel telemetry, delay risk, route ETA, delivery windows.
- **Weather and physical risk:** storm alerts, site imagery, air quality.
- **Counterparty and compliance:** registry, sanctions, credit, reserve, invoice, purchase order and contract obligations.
- **Price and spread:** observed price, financial data, gas price, FX, macro rate and a dollar check.
- **Power and compute:** the hourly hash, lease or curtail allocation engine, now one module of the desk.

All five modules write to one ledger. The evidence engine turns their answers into a composite signal, expected profit and loss, total intelligence spend, profit and loss per dollar of intelligence, and an escalation decision. Missing fields stay NO QUOTE and are never invented.

## Proof of a real purchase

Latest desk run: `417431ea-9eab-4c06-a832-6bc3e1f84b5`

- Paid calls: 14
- Signal hashes recorded: 7
- Payment rows: 7
- Intelligence spend: $0.07 of a $0.50 budget
- Composite signal: 50
- Expected paper profit and loss: $665,000
- Profit and loss per intelligence dollar: $9,500,000
- Escalation: REJECT because counterparty clearance failed
- Modules with findings: route, weather, counterparty, price, power

First three receipt hashes:

```
0xddb5a62aa52dd1a56b4fecbc6ca6bcbf833eaf4eb4acb93b466d17ebfbf47a96
0x08b1216990ce79953b3d71b3a33f51f681a754605334b5c5d8efdcdc7aa043a0
0x90d31654e3261b5ad426d0537125d1ba6c3f5fbbf1668473365158b94c090a64
```

Further receipt and signal hashes are stored in the run snapshot. Every signal hash verifies at `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`. The in-app Verify button proxies that endpoint and shows the raw response unedited.

## Production smoke test

The deployed desk was run end to end on production on 1 December 2026.

- Endpoint: `POST https://tawt-plum.vercel.app/api/runs`
- Run: `dfa0ca3b-656b-4e1e-a97a-c4caf90c5200`
- Duration: 44.6 seconds on a Vercel function with a 60 second limit
- Paid calls: 14
- Spend: $0.09 of a $0.50 budget
- Composite signal: 50
- Escalation: REJECT, counterparty registry returned not active
- Status: HTTP 200, ndjson stream closed cleanly

## Run locally

```
pnpm install
cp .env.example .env.local     # put your Anjoman key in .env.local
pnpm dev
# open http://localhost:3000/app
```

The key is read only by server code. `.env.local` and the planning documents in `.plan/` are gitignored.

## Checks

```
pnpm test        # 37 tests: decision math, desk planner, evidence, module contracts
pnpm typecheck
pnpm build
```

## Documents

| File | What it covers |
| --- | --- |
| `docs/SUBMISSION.md` | Submission copy, links and disclosure |
| `docs/PROOF.md` | The live run, receipt hashes and module state |
| `/docs` | Product, desk modules, allocation math and receipts |

The deployed documentation site is the source of truth for product and engine behaviour.

## Demo

`public/demo-desk.webm` is a 38 second recording of a live purchase and verification. The long purchase wait is cut from the recording. `public/receipts-loop.webm` is a 12 second muted loop of the receipt rail filling at 4x.

## Constraints

Every displayed number traces to a Telegraph receipt. No synthetic prices, hashes or receipts. Positions are paper and spend is test USDC, stated in the app and the video. No dispatch, no trading, no shared code with the other submission.
