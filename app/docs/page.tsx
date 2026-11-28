import Link from "next/link";
import DocsShell from "@/components/DocsShell";

export default function DocsHome() {
  return (
    <DocsShell
      title="What is Tawt?"
      subtitle="An allocation agent for bitcoin miners, built on receipted intelligence from Telegraph."
      toc={[
        { id: "what-it-does", label: "What it does" },
        { id: "three-things", label: "Three things to know" },
        { id: "buys", label: "What it buys" },
        { id: "make-one", label: "Make one" },
        { id: "related", label: "Related topics" },
      ]}
    >
      <video controls className="w-full rounded-lg border border-zinc-800" src="/demo-fast.webm" poster="/app-preview.png" />

      <h2 id="what-it-does">What it does</h2>
      <p>
        A mining site has one recurring decision: for every hour of the operating day, should the machines hash, should the same megawatts be leased to an AI tenant, or should the site curtail? Tawt buys the inputs to that decision through Telegraph, applies an explicit budget, and returns a 24-hour schedule with a receipt behind every number.
      </p>
      <p>
        It does not trade, bid into a market or dispatch anything. It produces a recommendation an operator can act on, and the evidence to defend it afterwards.
      </p>

      <h2 id="three-things">Three things to know</h2>
      <div className="doc-card"><strong>Receipted by construction</strong>Every price, hashprice, lease comparable, weather line and news result comes from a paid Telegraph call. Unpriced hours are shown as NO QUOTE; nothing is interpolated.</div>
      <div className="doc-card"><strong>Budget before autonomy</strong>The agent plans its purchase list, caps each question, stops when the next call would exceed the budget, and records every payment row. Autonomy happens inside a spending envelope you set.</div>
      <div className="doc-card"><strong>Proof is part of the interface</strong>Each answer carries its miner, amount, signal hash and receipt hash. The Verify button asks the Telegraph devnode for the raw signal and shows it unedited.</div>

      <h2 id="buys">What it buys</h2>
      <table>
        <thead><tr><th>Input</th><th>Intent</th><th>Used for</th></tr></thead>
        <tbody>
          <tr><td>Hashprice</td><td><code>MINING_HASHPRICE_VERIFY_GENERAL</code></td><td>Revenue per PH/s per day</td></tr>
          <tr><td>Day-ahead LMP</td><td><code>GRID_POWER_PRICE_GENERAL</code></td><td>Power cost for each of 24 hours</td></tr>
          <tr><td>AI lease comparable</td><td><code>WEB_SEARCH_GENERAL</code></td><td>Alternative revenue per MW-hour</td></tr>
          <tr><td>Weather</td><td><code>WEATHER_FORECAST_GENERAL</code></td><td>Context flags, not the math</td></tr>
          <tr><td>Grid news</td><td><code>NEWS_SEARCH_GENERAL</code></td><td>Context for the evening block</td></tr>
        </tbody>
      </table>
      <p>The 24 hourly prices are pinned to an active CAISO day-ahead miner resolved from the live registry. No miner id is hardcoded.</p>

      <h2 id="make-one">Make one</h2>
      <p>Clone the repository, add a key, start the app and press <strong>Build schedule</strong>. The full sequence is in <Link href="/docs/quickstart">Quickstart</Link>.</p>
      <pre><code>{`pnpm install
cp .env.example .env.local   # TELEGRAPH_API_KEY=anjoman_...
pnpm dev
# open http://localhost:3000/app`}</code></pre>
      <div className="doc-callout">All purchases use Sepolia test USDC from the Anjoman faucet. No mainnet funds are involved.</div>

      <h2 id="related">Related topics</h2>
      <ul>
        <li><Link href="/docs/allocation">Allocation math</Link> — how HASH, LEASE and CURTAIL are chosen.</li>
        <li><Link href="/docs/intents">Intents and miners</Link> — schemas, miner resolution and the request shape.</li>
        <li><Link href="/docs/receipts">Budget and receipts</Link> — caps, payment rows and verification.</li>
        <li><Link href="/docs/faq">FAQ</Link> — common questions and honest limitations.</li>
      </ul>
    </DocsShell>
  );
}
