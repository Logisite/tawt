# Tawt

Tawt buys CAISO day-ahead power prices, hashprice, weather and grid news through Telegraph, then prints a 24-hour mine-or-curtail schedule with a receipt for every paid call.

- Hackathon: Telegraph Hackathon Season II, Apps & Agents, Mission 12
- Network: Ethereum Sepolia testnet, faucet USDC
- Pricing: CAISO day-ahead hub NP15 (SP15/ZP26 selectable)

## Proof of a real purchase

- Run id: `95d51750-a3e2-415c-bcb2-e36a9519656a`
- Paid calls: 29
- Payment rows (receipts): 28
- Signal hashes: 27
- Spend: $0.28 of $0.30 escrow budget
- Hours priced: 24 of 24
- Verdict: CURTAIL
- Hash break-even LMP: $43.73/MWh
- Allocation gain against hashing: $2536.23

First three receipt hashes:

```
0xb79f05d2c1eb2c5e3fc9246ea0c2437e596e37b832312662ada94a529021380e
0x4410b2a0fd328fcfad0736f2df2e5996e1db411d476eec1540f1070df8246a64
0x7747696f9e642a43d5f7756e48678a0de498f701b4f77d8823054b5ba28d14ed
```

First three signal hashes:

```
0x3c5022a157e8454bb985f1f9a1a4ddc497f45d0197911fe5679ab5837603c1b5
0x92a4ab0a50d4af77fef3497800a12af794dcc9c88c8a43b781dcdab4dc6553f3
0xe7e4b74fb8d3821bbe8ef31bef2a4a39f5f3bce6f7906e1ba9940550db90b237
```

Any signal hash verifies at `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`. The in-app Verify button proxies that endpoint and shows the raw response unedited.

## Landing page

The landing page uses GSAP for the scroll-scrubbed real curve, cursor spotlight, receipt cascade and odometer stats. The hero background is a React Three Fiber fullscreen-quad shader with two-level domain-warped FBM and a lerped mouse uniform; alpha follows luminance so it composes over the near-black theme, with a vignette and a static CSS fallback under reduced motion.

## Demo

`public/demo-fast.webm` is a 52-second recording of a live purchase, the finished schedule, and one signal hash verified against the devnode. The purchase phase runs at 2×; verification is at normal speed. `public/receipts-loop.webm` is a 12-second muted loop of the receipt rail filling at 4×, used on the landing page.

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
