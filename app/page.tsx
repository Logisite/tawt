import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const features = [
  {
    n: "01",
    title: "Buys the inputs",
    body: "Hashprice, CAISO day-ahead LMP for every hour, weather and grid news are purchased through Telegraph. No API key reaches the browser.",
  },
  {
    n: "02",
    title: "Computes the call",
    body: "Break-even LMP, hourly margin, a two-hour hysteresis rule and an explicit budget. Unpriced hours stay NO QUOTE — never interpolated.",
  },
  {
    n: "03",
    title: "Proves every number",
    body: "One receipt per paid call, with miner, amount and signal hash. Verify any hash against the Telegraph devnode from inside the app.",
  },
];

const stats = [
  ["27", "paid calls in the last run"],
  ["24/24", "hours priced"],
  ["$0.28", "spent of a $0.30 budget"],
  ["28", "receipt rows"],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#08090a] text-zinc-200">
      <SiteHeader />

      <section className="relative overflow-hidden border-b border-zinc-900">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(63,63,70,0.28),transparent_65%)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-24 sm:pt-32">
          <div className="text-[11px] uppercase tracking-[0.22em] text-zinc-600">
            Telegraph Hackathon · Season II · Mission 12
          </div>
          <h1 className="mt-6 max-w-3xl text-5xl font-medium leading-[1.05] tracking-tight text-zinc-50 sm:text-7xl">
            Every megawatt, every hour, one decision.
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-zinc-500">
            Tawt buys CAISO day-ahead power prices, hashprice, weather and grid news through Telegraph, then prints a mine-or-curtail schedule with a receipt behind every number.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/app" className="rounded-full bg-zinc-100 px-5 py-2 text-sm font-medium text-zinc-900 hover:bg-white">
              Open the app
            </Link>
            <Link href="/docs" className="rounded-full border border-zinc-800 px-5 py-2 text-sm text-zinc-300 hover:border-zinc-600">
              Read the docs
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="overflow-hidden rounded-lg border border-zinc-800 bg-[#0c0d0f]">
          <div className="flex h-8 items-center gap-1.5 border-b border-zinc-800 px-3">
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="ml-3 font-mono text-[10px] text-zinc-600">tawt / schedule</span>
          </div>
          {/* Real screenshot of a completed live run, not a mock. */}
          <img src="/app-preview.png" alt="Tawt showing a completed curtailment schedule and receipt ledger" className="w-full" />
        </div>
        <div className="mt-3 text-right font-mono text-[11px] text-zinc-600">
          live run · 27 paid calls · $0.28 · 24 of 24 hours quoted
        </div>
      </section>

      <section id="product" className="border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-600">How it works</div>
          <h2 className="mt-4 max-w-xl text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
            A desk, not a dashboard.
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-zinc-800 bg-zinc-800 md:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.n} className="bg-[#08090a] p-6">
                <div className="font-mono text-[11px] text-zinc-600">{feature.n}</div>
                <h3 className="mt-5 text-lg text-zinc-100">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-500">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="proof" className="border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-600">Proof of purchase</div>
          <h2 className="mt-4 max-w-xl text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
            The evidence is part of the product.
          </h2>
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-zinc-800 bg-zinc-800 md:grid-cols-4">
            {stats.map(([value, label]) => (
              <div key={label} className="bg-[#08090a] p-6">
                <div className="font-mono text-2xl text-zinc-100">{value}</div>
                <div className="mt-2 text-xs text-zinc-600">{label}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 font-mono text-[11px] leading-5 text-zinc-600">
            run 6e37ba7b-f058-4bee-ad3d-2a6ac7215567 · receipt 0xdd337ae839300400149a016bd2eaaccd73bf4c33b9f4edce925bb5fca3d9a5e9
          </div>
          <video controls className="mt-8 w-full rounded-lg border border-zinc-800" src="/demo-90s.webm" />
        </div>
      </section>

      <section className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-5 py-16">
          <div>
            <h2 className="text-2xl font-medium tracking-tight text-zinc-50">See the schedule.</h2>
            <p className="mt-2 text-sm text-zinc-500">One click buys the data and returns the decision.</p>
          </div>
          <Link href="/app" className="ml-auto rounded-full bg-zinc-100 px-5 py-2 text-sm font-medium text-zinc-900 hover:bg-white">
            Open the app ↗
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
