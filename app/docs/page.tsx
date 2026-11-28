import Link from "next/link";
import DocsShell from "@/components/DocsShell";

export default function DocsHome() {
  return (
    <DocsShell
      title="What is Tawt?"
      subtitle="A receipted paper trading evidence desk for physical commodity decisions."
      toc={[
        { id: "what-it-does", label: "What it does" },
        { id: "three-things", label: "Three things to know" },
        { id: "modules", label: "The five modules" },
        { id: "make-one", label: "Make one" },
        { id: "related", label: "Related topics" },
      ]}
    >
      <video controls className="w-full rounded-lg border border-zinc-800" src="/demo-desk.webm" poster="/app-preview.png" />

      <h2 id="what-it-does">What it does</h2>
      <p>
        A physical trading house decides whether a cargo, a counterparty and a price spread are good enough to act on. Tawt buys the intelligence for that decision through Telegraph, builds one composite signal from the answers, and returns a paper trade card.
      </p>
      <p>
        The card shows expected profit and loss, the exact amount spent on intelligence, profit and loss per dollar of intelligence, and an escalation status. Every input has a receipt hash and a signal hash that a third party can verify.
      </p>

      <h2 id="three-things">Three things to know</h2>
      <div className="doc-card"><strong>Evidence first</strong>Every field on the card comes from a paid Telegraph answer. Missing fields are NO QUOTE and are never filled with a guess.</div>
      <div className="doc-card"><strong>One ledger, five modules</strong>Route, weather, counterparty, price and power all use the same planner, the same budget guard and the same receipt ledger. Nothing is a separate product.</div>
      <div className="doc-card"><strong>Measured return</strong>The headline number is profit and loss per dollar of intelligence, a metric a subscription data vendor cannot produce.</div>

      <h2 id="modules">The five modules</h2>
      <table>
        <thead><tr><th>Module</th><th>Buys</th><th>Changes</th></tr></thead>
        <tbody>
          <tr><td>Route and cargo</td><td>Port queues, vessel state, delay risk, ETA, delivery window</td><td>Arrival, demurrage exposure, timing</td></tr>
          <tr><td>Weather and risk</td><td>Storm alert, site imagery, air quality</td><td>Risk adjustment on the expected spread</td></tr>
          <tr><td>Counterparty</td><td>Registry, sanctions, credit, reserve, invoice, PO, contract</td><td>Whether the trade may be escalated</td></tr>
          <tr><td>Price and spread</td><td>Observed price, financial data, gas, FX, macro rate</td><td>Entry, exit and finance cost</td></tr>
          <tr><td>Power and compute</td><td>Hashprice, day-ahead LMP, AI lease comparable, weather, news</td><td>Hourly hash, lease or curtail allocation</td></tr>
        </tbody>
      </table>
      <p>The full breakdown with intent names and live miner counts is in <Link href="/docs/desk-modules">Desk modules</Link>.</p>

      <h2 id="make-one">Make one</h2>
      <p>Clone the repository, add a key, start the app and press <strong>Build trade</strong>.</p>
      <pre><code>{`pnpm install
cp .env.example .env.local   # TELEGRAPH_API_KEY=anjoman_...
pnpm dev
# open http://localhost:3000/app`}</code></pre>
      <div className="doc-callout">All positions are paper and all spend is Sepolia test USDC. This is stated in the app, the README and the video.</div>

      <h2 id="related">Related topics</h2>
      <ul>
        <li><Link href="/docs/quickstart">Quickstart</Link> from checkout to a receipted trade card.</li>
        <li><Link href="/docs/desk-modules">Desk modules</Link> for every intent and parameter.</li>
        <li><Link href="/docs/allocation">Allocation math</Link> for the power and compute module.</li>
        <li><Link href="/docs/faq">FAQ</Link> for honest limitations.</li>
      </ul>
    </DocsShell>
  );
}
