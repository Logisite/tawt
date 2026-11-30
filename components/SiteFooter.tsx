import Link from "next/link";

const columns = [
  {
    title: "Product",
    links: [
      ["Overview", "/"],
      ["Live app", "/app"],
      ["Five questions", "/#product"],
      ["Proof", "/#proof"],
    ],
  },
  {
    title: "Resources",
    links: [
      ["Documentation", "/docs"],
      ["Desk modules", "/docs/desk-modules"],
      ["Allocation math", "/docs/allocation"],
      ["Receipts", "/docs/receipts"],
    ],
  },
  {
    title: "Hackathon",
    links: [
      ["Telegraph S2", "https://hackathon.telegraphprotocol.com/"],
      ["Mission 08", "https://hackathon.telegraphprotocol.com/missions/commodities"],
      ["Protocol docs", "https://docs.telegraphprotocol.com/"],
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer id="desk" className="relative z-10 min-h-[100svh] overflow-hidden border-t border-white/10">
      <div className="valley-plate" style={{ backgroundImage: "url('/scene/valley-wide.webp')" }} aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#08090a] to-transparent" aria-hidden />
      <div className="hero-scrim" aria-hidden />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-8 pt-32 sm:px-8">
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

        <div className="mt-16 rounded-2xl border border-white/10 bg-[#08090a]/72 p-6 backdrop-blur-xl sm:p-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div>
              <div className="text-sm font-semibold tracking-[0.18em] text-zinc-100">TAWT</div>
              <p className="mt-3 max-w-xs text-xs leading-5 text-zinc-400">
                A receipted paper trading evidence desk for physical commodity decisions. Built for Telegraph Hackathon Season II, Mission 08.
              </p>
            </div>
            {columns.map((column) => (
              <div key={column.title}>
                <div className="text-[11px] uppercase tracking-widest text-zinc-500">{column.title}</div>
                <ul className="mt-3 space-y-2 text-xs text-zinc-300">
                  {column.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="hover:text-white">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] text-zinc-500">
            <span>Telegraph Season II · Mission 08 · paper positions, testnet spend</span>
            <span>run 417431ea · 14 calls · $0.07</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
