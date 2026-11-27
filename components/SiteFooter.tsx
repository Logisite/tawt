import Link from "next/link";

const columns = [
  { title: "Product", links: [["Overview", "/"], ["Live app", "/app"], ["Proof", "/#proof"]] },
  { title: "Resources", links: [["Documentation", "/docs"], ["Decision math", "/docs#math"], ["Intents", "/docs#intents"]] },
  { title: "Hackathon", links: [["Telegraph S2", "https://hackathon.telegraphprotocol.com/"], ["Mission 12", "https://hackathon.telegraphprotocol.com/missions/mining-and-power"], ["Docs", "https://docs.telegraphprotocol.com/"]] },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-zinc-800/70">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
        <div>
          <div className="text-sm font-semibold text-zinc-100">TAWT</div>
          <p className="mt-3 max-w-xs text-xs leading-5 text-zinc-600">
            A curtailment desk for bitcoin miners. Built for Telegraph Hackathon Season II, Mission 12.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <div className="text-[11px] uppercase tracking-widest text-zinc-600">{column.title}</div>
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
      <div className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-5 py-5 text-[11px] text-zinc-600">
          <span>All purchases run on Telegraph testnet with faucet USDC.</span>
          <span className="ml-auto">Every price on screen traces to a receipt.</span>
        </div>
      </div>
    </footer>
  );
}
