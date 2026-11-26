# Tawt

Tawt buys CAISO day-ahead power prices, hashprice, weather and grid news through Telegraph, then prints a 24-hour mine-or-curtail schedule with a receipt for every paid call.

- Hackathon: Telegraph Hackathon Season II, Apps & Agents, Mission 12
- Network: Ethereum Sepolia testnet, faucet USDC
- Pricing: CAISO day-ahead hub NP15 (SP15/ZP26 selectable)

## Proof of a real purchase

- Run id: `9c56e785-d59c-4a27-b4cd-e2a67450cc4d`
- Paid calls: 27
- Payment rows (receipts): 28
- Signal hashes: 27
- Spend: $0.28 of $0.30 escrow budget
- Hours priced: 24 of 24
- Verdict: CURTAIL
- Break-even LMP: $43.75/MWh
- Savings against the day-ahead curve: $645.83

First three receipt hashes:

```
0x991f786fd2a6681dbbbd31ff765d0f44e1dc4c0256f8fc196c3f0019c1ff2f1d
0x4ab06dd6ddd90312d3acb130c8693a97364fc409417b14ceb4eec59fc8738a45
0x3fe2d7cb4472361e707ef4c6e1bcc9b59a94a7937051adf8b4dd2af14d5ebd79
```

First three signal hashes:

```
0xea28d08c75eb88dbdb023510de1d7d44956bdfc5634c67ef8b62e035d843a4c7
0x47768310b6a835cb8144b8da39596d2a9b78bffe26804101dcc075b6e36a5091
0x4cac9bc1ac8176eed4ae4269b2ea0e0e290dd576f7a89836374ab5552563b025
```

Any signal hash verifies at `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`. The in-app Verify button proxies that endpoint and shows the raw response unedited.

## Demo

`demo-90s.webm` is a 90-second recording of a live purchase, the finished schedule, and one signal hash verified against the devnode.

## Run locally

```
pnpm install
cp .env.example .env.local     # put your Anjoman key in .env.local
pnpm dev
```

The key is read only by server code. `.env.local` and the planning documents in `.plan/` are gitignored.

## Checks

```
pnpm test          # decision math, hysteresis, budget planner
pnpm typecheck
pnpm build
```

All prices come from Telegraph receipts. Unpriced hours are shown as NO QUOTE, never interpolated. No synthetic prices, hashes or receipts exist in this repository.
