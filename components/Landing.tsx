import Link from "next/link";
import { CURVE } from "@/components/landing/data";
import FlowField from "@/components/site/FlowField";
import { Receipt, ReceiptStream } from "@/components/site/Receipt";

const MODULES = [
  {
    title: "Route and cargo",
    line: "Port queues, vessel telemetry, delay risk, ETA, delivery windows.",
    result: "No quote. The port queue did not return inside the run.",
    ok: false,
  },
  {
    title: "Weather and physical risk",
    line: "Storm exposure, site imagery and local air constraints.",
    result: "Rotterdam moderate, 42 km/h peak gusts.",
    ok: true,
  },
  {
    title: "Counterparty and compliance",
    line: "Registry, sanctions, credit, reserve, invoices, purchase orders.",
    result: "Meridian Metals BV not active. Clearance fails.",
    ok: true,
  },
  {
    title: "Price and spread",
    line: "Observed shelf price, market data, gas, FX, macro and a dollar check.",
    result: "No quote. The shelf price did not return inside the run.",
    ok: false,
  },
  {
    title: "Power and compute",
    line: "The hourly hash, lease and curtail engine, one module of the desk.",
    result: "CAISO NP15 printed $49.51 per MWh at 17:00.",
    ok: true,
  },
];

const GROUND = [
  {
    title: "No invented numbers",
    body: "If a required field does not come back from a paid call, the module reports no quote and the card says so. The missing value is never filled in.",
  },
  {
    title: "Testnet, stated plainly",
    body: "Purchases settle in testnet USDC from the faucet. Positions are paper. No order reaches a market, no cargo moves and no power is dispatched.",
  },
  {
    title: "Open, end to end",
    body: "The desk, the modules, the planner and the evidence engine are in one public repo. Every signal hash verifies against the Telegraph devnode.",
  },
];

const W = 1000;
const H = 210;
const LO = 39.2;
const HI = 50.4;
const x = (index: number) => (index / 23) * (W - 24) + 12;
const y = (value: number) => 12 + ((HI - value) / (HI - LO)) * (H - 40);
const points = CURVE.map((value, index) => `${x(index)},${y(value)}`).join(" ");

const SNIPPET = `# plan, buy and price one paper trade
curl -X POST https://tawt-plum.vercel.app/api/runs \\
  -H 'content-type: application/json' \\
  -d '{
    "clientRunId": "8c1f0a4e-...",
    "trade": { "commodity": "copper", "budgetUsd": 0.5, ... }
  }'

# the response is ndjson, one event per line
{"type":"plan","calls":[...],"budgetUsd":0.5}
{"type":"quote","quote":{"intent":"STORM_ALERT_GENERAL",...}}
{"type":"done","run":{"tradeCard":{"escalation":"REJECT",...}}}`;

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-[1360px] px-4 sm:px-7">{children}</div>;
}

export default function Landing() {
  return (
    <div className="tawt-site relative min-h-screen">
      <header className="sticky top-0 z-50 border-b border-[var(--t-line)] bg-[#f4f0e7]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-4 sm:px-7">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold tracking-[0.2em] text-[var(--t-ink)]">TAWT</span>
            <span className="hidden text-[12px] text-[var(--t-mute)] sm:inline">paper trading evidence desk</span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            <a href="#how" className="rounded-full px-3 py-2 text-[13.5px] text-[var(--t-soft)] transition-colors hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]">How it works</a>
            <a href="#modules" className="rounded-full px-3 py-2 text-[13.5px] text-[var(--t-soft)] transition-colors hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]">Modules</a>
            <a href="#evidence" className="rounded-full px-3 py-2 text-[13.5px] text-[var(--t-soft)] transition-colors hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]">Evidence</a>
            <Link href="/docs" className="rounded-full px-3 py-2 text-[13.5px] text-[var(--t-soft)] transition-colors hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]">Docs</Link>
          </nav>
          <Link href="/app" className="t-btn t-btn-ink ml-auto md:ml-0">Open the desk</Link>
        </div>
      </header>

      <main>
        <Shell>
          <section className="pt-3">
            <div data-hero className="t-panel flex min-h-[calc(100svh-6rem)] flex-col justify-end px-5 pb-8 pt-14 sm:px-10 sm:pb-10 lg:px-14">
              <FlowField />
              <div className="relative z-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-14">
                <div>
                  <p className="t-eyebrow">Telegraph Hackathon Season II · Mission 08 · Commodities</p>
                  <h1 className="t-display-xl mt-5 max-w-[15ch] text-[var(--t-ink)]">
                    Every trade, every receipt, one defensible decision.
                  </h1>
                  <p className="mt-6 max-w-[48ch] text-[17px] leading-[1.58] text-[var(--t-soft)]">
                    Tawt buys freight, weather, counterparty, price and power intelligence through
                    Telegraph, then prices one paper copper trade. The decision, the cost of the
                    intelligence and the receipt behind every input arrive together.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link href="/app" className="t-btn t-btn-ink t-btn-lg">Open the desk</Link>
                    <Link href="/docs" className="t-arrowlink">
                      Read the docs <span aria-hidden>→</span>
                    </Link>
                  </div>
                  <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-[var(--t-line)] pt-5 font-mono text-[11.5px] text-[var(--t-mute)]">
                    <div><dt className="inline">run </dt><dd className="inline text-[var(--t-soft)]">417431ea</dd></div>
                    <div><dt className="inline">paid calls </dt><dd className="inline text-[var(--t-soft)]">14</dd></div>
                    <div><dt className="inline">spend </dt><dd className="inline text-[var(--t-soft)]">$0.07 of $0.50</dd></div>
                    <div><dt className="inline">tests </dt><dd className="inline text-[var(--t-soft)]">37</dd></div>
                  </dl>
                </div>
                <div className="flex justify-start lg:justify-end">
                  <Receipt />
                </div>
              </div>
            </div>
          </section>

          <section aria-label="Modules live in the desk" className="mt-3">
            <div className="flex flex-wrap gap-2">
              {["Route and cargo", "Weather and risk", "Counterparty", "Price and spread", "Power and compute"].map((name, i) => (
                <div key={name} className="t-chip">
                  <span className="font-mono text-[10px] text-[var(--t-faint)]">0{i + 1}</span>
                  <span>{name}</span>
                </div>
              ))}
              <div className="t-chip shrink-0 border-transparent bg-transparent text-[var(--t-faint)]">
                one trade card
              </div>
            </div>
          </section>
        </Shell>

        <section id="how" className="scroll-mt-20 pb-6 pt-24 sm:pt-32">
          <Shell>
            <div className="mx-auto max-w-[900px] text-center">
              <h2 className="t-display-l text-[var(--t-ink)]">
                A number without a source is a rumour. A desk cannot trade on rumours.
              </h2>
              <p className="mx-auto mt-6 max-w-[60ch] text-[17px] leading-[1.6] text-[var(--t-mute)] sm:text-[19px]">
                Commodity decisions fail quietly: a stale port queue, a counterparty nobody checked,
                a spread taken from a screenshot. Tawt buys the inputs first, under a budget, and
                keeps the receipt for each one. What did not come back stays empty.
              </p>
            </div>
            <div className="mt-12 hidden md:block">
              <ReceiptStream />
              <div className="mx-auto flex max-w-[900px] justify-between px-2 text-[12px] text-[var(--t-mute)] sm:px-16">
                <span>What the desk asks for</span>
                <span>What Telegraph returns</span>
              </div>
            </div>
            <div className="mt-10 md:hidden">
              <div className="divide-y divide-[var(--t-line)] border-y border-[var(--t-line)]">
                {[
                  ["STORM_ALERT_GENERAL", "0x08b12169", "0.01"],
                  ["CORPORATE_REGISTRY_LOOKUP_GENERAL", "0x90d31654", "0.01"],
                  ["CRYPTO_PRICE_USD", "0x2f8c55d1", "0.01"],
                ].map(([intent, hash, paid]) => (
                  <div key={intent} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[11px] text-[var(--t-ink)]">{intent}</p>
                      <p className="mt-1 text-[12px] text-[var(--t-mute)]">paid receipt {hash}…</p>
                    </div>
                    <span className="tnum shrink-0 text-[12px] text-[var(--t-seal)]">${paid}</span>
                  </div>
                ))}
              </div>
            </div>
          </Shell>
        </section>

        <section className="pt-16 sm:pt-24">
          <Shell>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="t-tile flex flex-col p-7 sm:p-10">
                <p className="text-[13px] font-medium text-[var(--t-soft)]">A dashboard</p>
                <p className="mt-1 text-[14px] text-[var(--t-mute)]">Numbers with no purchase behind them</p>
                <p className="mt-8 text-[22px] leading-snug tracking-[-0.015em] text-[var(--t-ink)] sm:text-[25px]">
                  You see a price. You cannot say who sold it, when, or what it cost.
                </p>
                <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-[var(--t-mute)]">
                  When the trade moves against you, there is nothing to audit and nothing to show
                  the desk that approved it.
                </p>
              </div>
              <div className="t-panel-flat flex flex-col border-[var(--t-line-strong)] p-7 sm:p-10">
                <p className="text-[13px] font-medium text-[var(--t-seal)]">Tawt</p>
                <p className="mt-1 text-[14px] text-[var(--t-mute)]">Evidence with a price</p>
                <p className="mt-8 text-[22px] leading-snug tracking-[-0.015em] text-[var(--t-ink)] sm:text-[25px]">
                  You see a decision. You can say what it cost, and verify every input.
                </p>
                <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-[var(--t-mute)]">
                  Fourteen paid calls, one card, seven signal hashes. Any one of them resolves at the
                  Telegraph devnode.
                </p>
              </div>
            </div>
          </Shell>
        </section>

        <section className="pt-20 sm:pt-28">
          <Shell>
            <div className="t-panel t-panel-dark px-5 py-12 sm:px-10 sm:py-16">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(58% 60% at 86% 112%, rgba(156,90,23,0.30), transparent 70%), radial-gradient(48% 52% at 8% -8%, rgba(44,103,72,0.20), transparent 70%)",
                }}
              />
              <div className="relative mx-auto max-w-[760px] text-center">
                <h2 className="t-display-l text-[#f7f5ef]">The desk, from the first call to the verdict</h2>
                <p className="mx-auto mt-5 max-w-[54ch] text-[16.5px] leading-[1.6] text-[#b8b3a8] sm:text-[18px]">
                  Pick a trade, set a budget, and watch each module come back with a receipt or a
                  refusal. The card appears when the money is spent, not before.
                </p>
              </div>
              <div className="relative mx-auto mt-10 max-w-[1080px] overflow-hidden rounded-[18px] border border-white/12 bg-[#08090a]">
                <div className="relative aspect-[16/11] sm:aspect-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/app-preview.png"
                    alt="The Tawt trade card: composite signal, expected profit and loss, intelligence spend, profit and loss per intelligence dollar, and an escalation verdict."
                    className="absolute inset-0 h-full w-full object-cover object-left-top sm:static sm:h-auto sm:w-full"
                  />
                </div>
              </div>
              <dl className="relative mx-auto mt-8 grid max-w-[1080px] grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-white/12 bg-white/10 md:grid-cols-4">
                {[
                  ["14", "paid calls"],
                  ["$0.07", "of a $0.50 budget"],
                  ["7", "signal hashes"],
                  ["1", "trade card"],
                ].map(([value, label]) => (
                  <div key={label} className="bg-[#111214] p-5">
                    <dd className="tnum text-[24px] font-light text-[#f4f2ec]">{value}</dd>
                    <dt className="mt-1 text-[12px] text-[#9a958a]">{label}</dt>
                  </div>
                ))}
              </dl>
              <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link href="/app" className="t-btn t-btn-lg bg-[#f4f2ec] text-[#12110f] hover:bg-white">Run the desk</Link>
                <a href="https://tawt-plum.vercel.app/demo-desk.webm" className="t-arrowlink text-[#f4f2ec]">
                  Watch the 38 second run <span aria-hidden>→</span>
                </a>
              </div>
            </div>
          </Shell>
        </section>

        <section id="modules" className="scroll-mt-20 py-20 sm:py-28">
          <Shell>
            <div className="max-w-[720px]">
              <h2 className="t-display-l text-[var(--t-ink)]">Five modules, one card</h2>
              <p className="mt-5 max-w-[56ch] text-[17px] leading-[1.6] text-[var(--t-mute)] sm:text-[19px]">
                Each module plans its own calls, caps every call at one cent and writes to the same
                ledger. The card is assembled from what actually came back.
              </p>
            </div>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map((m) => (
                <div key={m.title} className="t-tile flex min-h-[210px] flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[16.5px] leading-snug tracking-[-0.01em] text-[var(--t-ink)]">{m.title}</span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                        m.ok
                          ? "border-[var(--t-seal)]/25 bg-[var(--t-seal-soft)] text-[var(--t-seal)]"
                          : "border-[var(--t-line-strong)] text-[var(--t-faint)]"
                      }`}
                    >
                      {m.ok ? "receipt" : "no quote"}
                    </span>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--t-mute)]">{m.line}</p>
                  <p className="mt-auto border-t border-[var(--t-line)] pt-4 text-[13px] leading-relaxed text-[var(--t-soft)]">
                    {m.result}
                  </p>
                </div>
              ))}
              <div className="t-panel-flat flex min-h-[210px] flex-col justify-between border-[var(--t-line-strong)] p-6">
                <p className="text-[16.5px] leading-snug tracking-[-0.01em] text-[var(--t-ink)]">
                  Nothing here is inferred from a screenshot.
                </p>
                <div>
                  <p className="text-[13.5px] leading-relaxed text-[var(--t-mute)]">
                    The evidence engine scores only returned fields. Missing inputs lower
                    completeness and stay visible on the card.
                  </p>
                  <Link href="/docs/desk-modules" className="t-arrowlink mt-4 text-[13.5px]">
                    How the modules work <span aria-hidden>→</span>
                  </Link>
                </div>
              </div>
            </div>
          </Shell>
        </section>

        <section id="power" className="scroll-mt-20 pb-20 sm:pb-28">
          <Shell>
            <div className="t-panel px-5 py-8 sm:px-10 sm:py-12">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <h2 className="t-display-l max-w-[16ch] text-[var(--t-ink)]">Power is priced like any other input</h2>
                  <p className="mt-5 max-w-[52ch] text-[16px] leading-[1.6] text-[var(--t-mute)]">
                    The power and compute module is the allocation engine from the start, now one
                    module of the desk. It buys the day ahead curve and compares it with the hash
                    break even instead of assuming a number.
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11.5px] text-[var(--t-mute)]">
                  <span>NP15 · 27 Nov</span>
                  <span>24 receipted hours</span>
                  <span>hash break even $43.73</span>
                </div>
              </div>
              <svg viewBox={`0 0 ${W} ${H}`} className="mt-9 w-full" role="img" aria-label="Day ahead NP15 curve against the hash break even">
                {CURVE.map((value, index) => (
                  <rect
                    key={index}
                    x={x(index) - 8}
                    y={Math.min(y(value), y(43.73))}
                    width="16"
                    height={Math.max(2, Math.abs(y(value) - y(43.73)))}
                    rx="2"
                    fill={value > 43.73 ? "#9c5a17" : "#2c6748"}
                    opacity="0.5"
                  />
                ))}
                <polyline points={points} fill="none" stroke="#12110f" strokeWidth="2.4" strokeLinejoin="round" />
                <line x1="12" x2={W - 12} y1={y(43.73)} y2={y(43.73)} stroke="#9c5a17" strokeWidth="1.6" strokeDasharray="7 6" />
              </svg>
              <div className="mt-2 flex justify-between font-mono text-[10.5px] text-[var(--t-faint)]">
                <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] text-[var(--t-faint)]">
                <div className="flex items-center gap-5">
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-sm bg-[#9c5a17]/60" /> above break even</span>
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-sm bg-[#2c6748]/60" /> below break even</span>
                  <span className="inline-flex items-center gap-2"><span className="h-px w-4 border-t border-dashed border-[#9c5a17]" /> hash break even</span>
                </div>
                <span className="text-[var(--t-faint)]">24 receipted hours</span>
              </div>
              <Link href="/docs/allocation" className="t-arrowlink mt-7">
                Read the allocation math <span aria-hidden>→</span>
              </Link>
            </div>
          </Shell>
        </section>

        <section className="pb-20 sm:pb-28">
          <Shell>
            <div className="t-panel t-panel-dark px-5 py-12 sm:px-10 sm:py-16">
              <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
                <div>
                  <h2 className="t-display-l max-w-[14ch] text-[#f7f5ef]">One endpoint, one stream of events</h2>
                  <p className="mt-5 max-w-[46ch] text-[16.5px] leading-[1.6] text-[#b8b3a8] sm:text-[18px]">
                    The desk is a planner and an evidence engine behind a single route. Post a trade
                    and a budget, read ndjson as the money goes out, and keep the final card.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link href="/docs" className="t-btn bg-[#f4f2ec] text-[#12110f] hover:bg-white">Read the docs</Link>
                    <a href="https://github.com/Logisite/tawt" className="t-arrowlink text-[#f4f2ec]">
                      Source on GitHub <span aria-hidden>→</span>
                    </a>
                  </div>
                </div>
                <pre className="min-w-0 overflow-x-auto rounded-[16px] border border-white/12 bg-[#08090a] p-5 font-mono text-[11.5px] leading-[1.7] text-[#c9c4b8] sm:p-6">
                  <code>{SNIPPET}</code>
                </pre>
              </div>
            </div>
          </Shell>
        </section>

        <section id="evidence" className="scroll-mt-20 pb-20 sm:pb-28">
          <Shell>
            <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
              <div>
                <h2 className="t-display-l max-w-[13ch] text-[var(--t-ink)]">Nothing here is invented</h2>
                <Link href="/app" className="t-arrowlink mt-6">Run it yourself <span aria-hidden>→</span></Link>
              </div>
              <div className="grid gap-10 sm:grid-cols-3">
                {GROUND.map((g) => (
                  <div key={g.title} className="border-t border-[var(--t-ink)] pt-5">
                    <p className="text-[18px] leading-snug tracking-[-0.01em] text-[var(--t-ink)]">{g.title}</p>
                    <p className="mt-3 text-[14px] leading-relaxed text-[var(--t-mute)]">{g.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </Shell>
        </section>

        <section className="pb-10">
          <Shell>
            <div className="t-panel-flat flex flex-col items-start justify-between gap-6 border-[var(--t-line-strong)] p-7 sm:flex-row sm:items-center sm:p-10">
              <div>
                <p className="t-display-m max-w-[20ch] text-[var(--t-ink)]">Open the desk. Run one trade. Keep the receipts.</p>
                <p className="mt-2 text-[14px] text-[var(--t-mute)]">Paper positions, testnet spend, a live run in under a minute.</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link href="/app" className="t-btn t-btn-ink t-btn-lg">Open the desk</Link>
                <Link href="/docs" className="t-arrowlink">Read the docs <span aria-hidden>→</span></Link>
              </div>
            </div>
          </Shell>
        </section>
      </main>

      <footer className="relative mt-10 overflow-hidden bg-[#0e0f10] text-[#f4f2ec]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.34]"
          style={{ backgroundImage: "url('/scene/valley-wide.webp')" }}
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0f10]/80 via-[#0e0f10]/55 to-[#0e0f10]" />
        <div className="relative mx-auto max-w-[1360px] px-4 pb-8 pt-16 sm:px-7 sm:pt-20">
          <div className="max-w-[760px]">
            <p className="text-[12px] uppercase tracking-[0.16em] text-[#8f8a7f]">Tawt</p>
            <p className="t-display-l mt-4 max-w-[18ch] text-[#f7f5ef]">
              The intelligence is the product. The trade is the receipt.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/app" className="t-btn bg-[#f4f2ec] text-[#12110f] hover:bg-white">Open the desk</Link>
              <Link href="/docs" className="t-arrowlink text-[#f4f2ec]">Read the docs <span aria-hidden>→</span></Link>
            </div>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-8 border-t border-white/12 pt-8 md:grid-cols-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8f8a7f]">Product</p>
              <ul className="mt-3 space-y-2 text-[13.5px] text-[#c9c4b8]">
                <li><Link href="/app" className="hover:text-white">Live desk</Link></li>
                <li><a href="#modules" className="hover:text-white">Modules</a></li>
                <li><a href="#evidence" className="hover:text-white">Evidence</a></li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8f8a7f]">Resources</p>
              <ul className="mt-3 space-y-2 text-[13.5px] text-[#c9c4b8]">
                <li><Link href="/docs" className="hover:text-white">Documentation</Link></li>
                <li><Link href="/docs/desk-modules" className="hover:text-white">Desk modules</Link></li>
                <li><Link href="/docs/receipts" className="hover:text-white">Receipts</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8f8a7f]">Hackathon</p>
              <ul className="mt-3 space-y-2 text-[13.5px] text-[#c9c4b8]">
                <li><a href="https://hackathon.telegraphprotocol.com/" className="hover:text-white">Telegraph S2</a></li>
                <li><a href="https://hackathon.telegraphprotocol.com/missions/commodities" className="hover:text-white">Mission 08</a></li>
                <li><a href="https://docs.telegraphprotocol.com/" className="hover:text-white">Protocol docs</a></li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8f8a7f]">Source</p>
              <ul className="mt-3 space-y-2 text-[13.5px] text-[#c9c4b8]">
                <li><a href="https://github.com/Logisite/tawt" className="hover:text-white">GitHub</a></li>
                <li><a href="https://github.com/Logisite/tawt/blob/landing-motion/docs/PROOF.md" className="hover:text-white">Run proof</a></li>
                <li><a href="https://github.com/Logisite/tawt/blob/landing-motion/LICENSE" className="hover:text-white">Licences</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-3 border-t border-white/12 pt-6 font-mono text-[10.5px] text-[#8f8a7f]">
            <span>run 417431ea · 14 paid calls · $0.07 · testnet USDC · paper positions</span>
            <span>Telegraph Hackathon Season II · 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
