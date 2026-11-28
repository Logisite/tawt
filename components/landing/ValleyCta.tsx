import Link from "next/link";

export default function ValleyCta() {
  return (
    <div id="desk" className="relative h-[140vh]">
      <section className="sticky top-0 flex h-screen items-center overflow-hidden px-5 pb-10 pt-24">
        <div className="valley-plate" style={{ backgroundImage: "url('/scene/valley-wide.webp')" }} aria-hidden />
        <div className="hero-scrim" aria-hidden />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="valley-inner max-w-3xl">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--amber)]/85">05 · The desk</div>
            <h2 className="mt-6 text-[clamp(2.9rem,9vw,6.8rem)] font-medium leading-[0.94] tracking-[-0.05em] text-zinc-50">
              Open the desk.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-300">Bring a trade. Leave with a receipt.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="orbit inline-flex items-center gap-2 rounded-full bg-[var(--paper)] px-6 py-3 text-sm font-medium text-[#0b0b0c] transition-colors hover:bg-white"
              >
                Open the app <span aria-hidden>↗</span>
              </Link>
              <Link
                href="/docs"
                className="rounded-full border border-white/15 px-5 py-3 text-sm text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.04]"
              >
                Read the docs
              </Link>
            </div>
          </div>
          <div className="mt-14 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] text-zinc-500">
            <span>Telegraph Season II · Mission 08 · paper positions, testnet spend</span>
            <span>run 417431ea · 14 calls · $0.07</span>
          </div>
        </div>
      </section>
    </div>
  );
}
