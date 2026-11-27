# Tawt

Tawt buys CAISO day-ahead power prices, hashprice, weather and grid news through Telegraph, then prints a 24-hour mine-or-curtail schedule with a receipt for every paid call.

- Hackathon: Telegraph Hackathon Season II, Apps & Agents, Mission 12
- Network: Ethereum Sepolia testnet, faucet USDC
- Pricing: CAISO day-ahead hub NP15 (SP15/ZP26 selectable)

## Proof of a real purchase

- Run id: `6e37ba7b-f058-4bee-ad3d-2a6ac7215567`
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
0xdd337ae839300400149a016bd2eaaccd73bf4c33b9f4edce925bb5fca3d9a5e9
0x59f38d2ebd43ba6663e2188647a1667c6d8f3c521b42773142af63dc9f581528
0x60a77e77833194e461331ffff4c6358f3fd9d061b615306bfbf4e7d5bf17d2cd
```

First three signal hashes:

```
0xb44fca643c43da02a90b4e886aa52df4f16794b3a8395fd8d280c1f777a030e5
0x9cdd07663a63f964b4883826f7251c6d65ab1f420d8655332b6220f05a9b78ef
0x5b53d8614c9dd8eb004ea1192866143367896eae1dd3f8284ee6ddafca17aa61
```

Any signal hash verifies at `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`. The in-app Verify button proxies that endpoint and shows the raw response unedited.

## Demo

`public/demo-90s.webm` is a 90-second recording of a live purchase, the finished schedule, and one signal hash verified against the devnode.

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
