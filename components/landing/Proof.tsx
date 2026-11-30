import { STATS } from "./data";

export default function Proof() {
  return (
    <section id="proof" className="relative border-t border-zinc-900/80">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#08090a] to-transparent" aria-hidden />
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-20">
        <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">Proof of purchase</div>
        <h2 className="mt-4 max-w-xl text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
          The evidence is part of the product.
        </h2>
        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/[0.06] md:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-[#08090a]/80 p-6 backdrop-blur-xl">
              <div
                className="font-mono text-2xl text-zinc-100"
                data-count={stat.count}
                data-decimals={stat.decimals}
                data-prefix={stat.prefix}
                data-suffix={stat.suffix}
              >
                {stat.prefix}{stat.count.toFixed(stat.decimals)}{stat.suffix}
              </div>
              <div className="mt-2 text-xs text-zinc-500">{stat.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 font-mono text-[11px] leading-5 text-zinc-500">
          run 417431ea-9eab-4c06-a832-6bc3e1f84b5 · 14 paid calls · 7 payment rows
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <video controls poster="/app-preview.png" className="w-full rounded-xl border border-white/10" src="/demo-desk.webm" />
          <video autoPlay muted loop playsInline className="w-full rounded-xl border border-white/10" src="/receipts-loop.webm" />
        </div>
        <p className="mt-2 font-mono text-[10px] text-zinc-500">Purchase phase shown at 2×; receipt loop at 4×. Verification at normal speed.</p>
      </div>

      <div className="relative z-10 border-t border-white/10 bg-[#08090a]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-7 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
          <span>Evidence complete</span>
          <span className="text-[var(--amber)]/80">Next · the desk</span>
        </div>
      </div>
    </section>
  );
}
