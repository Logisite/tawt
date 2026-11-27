import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const nav = [
  ["Quick start", "#quickstart"],
  ["Decision math", "#math"],
  ["What it buys", "#intents"],
  ["Budget and receipts", "#receipts"],
  ["Failure states", "#failures"],
  ["Testnet", "#testnet"],
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-zinc-900 py-10">
      <h2 className="text-2xl font-medium tracking-tight text-zinc-50">{title}</h2>
      <div className="mt-5 space-y-4 text-sm leading-7 text-zinc-400">{children}</div>
    </section>
  );
}

export default function Docs() {
  return (
    <main className="min-h-screen bg-[#08090a] text-zinc-200">
      <SiteHeader />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-14 md:grid-cols-[180px_minmax(0,1fr)]">
        <aside className="hidden md:block">
          <div className="sticky top-20">
            <div className="text-[11px] uppercase tracking-widest text-zinc-600">Documentation</div>
            <nav className="mt-4 space-y-1 text-xs">
              {nav.map(([label, href]) => (
                <a key={href} href={href} className="block rounded px-2 py-1.5 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200">{label}</a>
              ))}
            </nav>
            <Link href="/app" className="mt-6 block px-2 text-xs text-zinc-500 hover:text-zinc-200">Open app ↗</Link>
          </div>
        </aside>

        <article className="min-w-0">
          <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-600">Tawt / Docs</div>
          <h1 className="mt-4 text-4xl font-medium tracking-tight text-zinc-50">How the desk works.</h1>

          <Section id="quickstart" title="Quick start">
            <p>Install dependencies, put an Anjoman API key in a local server-side file, then start the app.</p>
            <pre className="overflow-auto rounded border border-zinc-800 bg-black p-4 font-mono text-xs text-zinc-400">{`pnpm install
cp .env.example .env.local   # set TELEGRAPH_API_KEY
pnpm dev
# open http://localhost:3000/app`}</pre>
            <p>The key is read only by server code. It is never sent to the browser and never committed.</p>
          </Section>

          <Section id="math" title="Decision math">
            <p>Hash revenue for one hour is the verified hashprice divided by 24, multiplied by the site&apos;s PH/s. Power cost is the hour&apos;s LMP multiplied by MW. Margin is the difference.</p>
            <pre className="overflow-auto rounded border border-zinc-800 bg-black p-4 font-mono text-xs text-zinc-400">{`revenue(h) = hashprice_usd_per_ph_day × PH / 24
power(h)   = LMP(h) × MW
margin(h)  = revenue(h) − power(h)
hash break-even = hashprice_usd_per_ph_day × PH / (24 × MW)
lease margin(h) = AI lease $/MW-hour − LMP(h)`}</pre>
            <p>Each hour goes to whichever is worth more: hashing or leasing the same MW to an AI tenant. If both lose money, curtail. Two consecutive lease or curtail calls are required; an isolated one is flagged THIN. Savings are the sum of (LMP − break-even) × MW over curtailed hours.</p>
          </Section>

          <Section id="intents" title="What it buys">
            <ul className="list-inside list-disc space-y-2">
              <li><span className="text-zinc-200">MINING_HASHPRICE_VERIFY_GENERAL</span> — one hashprice answer, with the block height read from a public chain tip.</li>
              <li><span className="text-zinc-200">GRID_POWER_PRICE_GENERAL</span> — one CAISO day-ahead LMP per hour, 24 in total.</li>
              <li><span className="text-zinc-200">WEATHER_FORECAST_GENERAL</span> — heat and storm context, not part of the math.</li>
              <li><span className="text-zinc-200">NEWS_SEARCH_GENERAL</span> — grid events, shown as context.</li>
            <li><span className="text-zinc-200">WEB_SEARCH_GENERAL</span> — a published AI data-centre lease, used to derive a $/MW-hour comparable with its sources kept.</li>
            </ul>
            <p>The hourly price miner is resolved from Telegraph&apos;s live miner registry by capability: active miners that publish CAISO day-ahead LMPs for the chosen hub. No miner id is hardcoded.</p>
          </Section>

          <Section id="receipts" title="Budget and receipts">
            <p>Planned cost is about $0.01 per call. A routed question can use a second miner, so the engine reads <span className="font-mono text-zinc-200">cost_usd_total ?? cost_usd</span> after every answer and stops when the next call would exceed the budget.</p>
            <p>Each answer produces one ledger row per payment, with miner, intent, amount in μUSDC and a receipt hash. The Verify button asks the devnode for the raw signal and shows it unedited. An hour that was not bought is marked NO QUOTE.</p>
          </Section>

          <Section id="failures" title="Failure states">
            <p>A rejected key, low balance, rate limit, missing miner, deadline or malformed answer is shown in the ledger with what it cost and what to do. A failed hour never silently becomes a run hour. A replay is a verbatim recording of a real run, never mixed with live quotes.</p>
          </Section>

          <Section id="testnet" title="Testnet">
            <p>Every purchase uses Sepolia test USDC from the Anjoman faucet. The escrow balance is charged per epoch. This is a testnet build; no mainnet funds are used and no claim of dispatch or trading is made.</p>
          </Section>

          <div className="py-10 text-xs text-zinc-600">
            <Link href="/" className="hover:text-zinc-300">← Back to overview</Link>
          </div>
        </article>
      </div>
      <SiteFooter />
    </main>
  );
}
