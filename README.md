<h1 align="center">Tawt</h1>

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white" alt="Next.js 16"></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

<p align="center">
  A paper commodity desk that buys the intelligence behind a trade and shows a receipt for every input.
</p>

## What it is

Tawt takes one proposed paper trade and returns one trade card. The card holds the decision, the expected profit and loss, the exact cost of the intelligence behind it, and the receipt for every field.

The operator enters the trade: commodity, route, counterparty, volume, entry and expected exit. The desk plans the intelligence it needs, buys that intelligence through Telegraph under a hard budget, and scores the result.

Five modules feed the same ledger:

| Module | What it buys |
| --- | --- |
| Route and cargo | Port congestion, vessel telemetry, delay risk, route ETA, delivery windows. |
| Weather and physical risk | Storm alerts, site imagery, air quality. |
| Counterparty and compliance | Registry, sanctions, credit, reserve, invoice, purchase order, contract terms. |
| Price and spread | Observed price, financial data, gas price, FX, macro rate, a dollar check. |
| Power and compute | Hourly hash, lease or curtailment allocation. |

A field that no source can answer stays `NO QUOTE`. The desk does not fill a gap with a guess.

## What a run returns

- A composite signal, scored from the module answers.
- Expected profit and loss for the paper position.
- Intelligence spend and the budget left.
- Profit and loss per dollar of intelligence.
- An escalation decision, `PROCEED` or `REJECT`, with the module that forced it.
- A receipt hash per finding, verifiable through the Telegraph devnode.

## Running it

Requirements: Node.js 20 or newer and pnpm.

```bash
pnpm install
cp .env.example .env.local     # add a Telegraph API key
pnpm dev
```

The app runs on `http://localhost:3000`. The desk is at `/app`, the docs at `/docs`.

`TELEGRAPH_API_KEY` is read by server code only and never reaches the browser.

## Checks

```bash
pnpm test        # decision math, planner, evidence and module contracts
pnpm typecheck
pnpm build
```

## API

| Route | What it does |
| --- | --- |
| `POST /api/runs` | Start a run and stream its events as newline-delimited JSON. |
| `GET /api/runs` | List runs held by the server. |
| `GET /api/runs/[id]` | Read one run. |
| `GET /api/verify` | Proxy a signal lookup to the Telegraph devnode. |
| `GET /api/health` | Liveness check. |

Runs are held in memory, so a restart clears them. Send a `clientRunId` to make a repeated request return the same run instead of buying again.

## Limits

- Paper positions only. The desk never dispatches, trades or moves funds.
- Payments use test USDC on Ethereum Sepolia.
- A run needs a live Telegraph key and a network connection; the desk cannot answer from cache.

## License

MIT. See [LICENSE](LICENSE).
