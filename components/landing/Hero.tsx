import Link from "next/link";

const HEADLINE = "Every trade, every receipt, one defensible decision.";

export default function Hero() {
  return (
    <div id="top" className="relative h-[190vh]">
      <section className="sticky top-0 flex min-h-screen items-center overflow-hidden border-b border-zinc-900/70">
        <div className="scene-plate" style={{ backgroundImage: "url('/scene/port-wide.webp')" }} aria-hidden />
        <div className="hero-scrim" aria-hidden />
        <div className="hero-copy relative z-10 mx-auto w-full max-w-6xl px-5 pb-12 pt-24 sm:pt-28">
          <div className="hero-fade text-[11px] uppercase tracking-[0.22em] text-[var(--amber)]/85">
            Telegraph Hackathon · Season II · Mission 08
          </div>
          <h1 className="mt-6 max-w-4xl text-5xl font-medium leading-[1.03] tracking-tight text-zinc-50 sm:text-6xl lg:text-7xl">
            {HEADLINE.split(" ").map((word, index) => (
              <span key={index} className="hero-word">
                <span className="hero-word-inner inline-block">{word}&nbsp;</span>
              </span>
            ))}
          </h1>
          <p className="hero-fade mt-7 max-w-xl text-base leading-7 text-zinc-300">
            Tawt buys freight, weather, counterparty, price and power intelligence through Telegraph, then returns a paper trade card with expected profit and loss, the exact cost of that intelligence, and a receipt behind every input.
          </p>
          <div className="hero-fade mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/app"
              className="orbit inline-flex items-center gap-2 rounded-full bg-[var(--paper)] px-5 py-2.5 text-sm font-medium text-[#0b0b0c] transition-colors hover:bg-white"
            >
              Open the app <span aria-hidden>↗</span>
            </Link>
            <Link
              href="/docs"
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.04]"
            >
              Read the docs
            </Link>
          </div>

          <div className="hero-fade mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-5">
            <div className="hero-route flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              <span className="text-zinc-200">Shanghai</span>
              <span className="relative h-px w-12 bg-white/20 sm:w-24">
                <span className="absolute -top-[2px] right-0 h-[5px] w-[5px] rounded-full bg-[var(--amber)]" />
              </span>
              <span className="text-zinc-200">Rotterdam</span>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-[10px] text-zinc-400">
              <span className="rounded-full border border-white/10 px-2.5 py-1">25,000 t copper</span>
              <span className="rounded-full border border-white/10 px-2.5 py-1">paper position</span>
              <span className="rounded-full border border-[var(--amber)]/30 px-2.5 py-1 text-[var(--amber)]/90">14 calls · $0.07</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
