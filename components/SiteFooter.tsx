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
    <footer className="relative border-t border-white/10 bg-[#08090a]/80 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
        <div>
          <div className="text-sm font-semibold tracking-[0.18em] text-zinc-100">TAWT</div>
          <p className="mt-3 max-w-xs text-xs leading-5 text-zinc-500">
            A receipted paper trading evidence desk for physical commodity decisions. Built for Telegraph Hackathon Season II, Mission 08.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <div className="text-[11px] uppercase tracking-widest text-zinc-500">{column.title}</div>
            <ul className="mt-3 space-y-2 text-xs text-zinc-400">
              {column.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="hover:text-zinc-100">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-5 py-5 text-[11px] text-zinc-500">
          <span>All purchases run on Telegraph testnet with faucet USDC.</span>
          <span className="ml-auto">Every price on screen traces to a receipt.</span>
        </div>
      </div>
    </footer>
  );
}
