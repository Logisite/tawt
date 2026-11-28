export default function ProductFrame() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14" style={{ perspective: "1200px" }}>
      <div className="product-frame relative overflow-hidden rounded-xl border border-white/10 bg-[#0c0d0f]/85 shadow-[0_30px_90px_rgba(0,0,0,.5)]">
        <div className="flex h-8 items-center gap-1.5 border-b border-white/10 px-3">
          <span className="h-2 w-2 rounded-full bg-zinc-700" />
          <span className="h-2 w-2 rounded-full bg-zinc-700" />
          <span className="h-2 w-2 rounded-full bg-zinc-700" />
          <span className="ml-3 font-mono text-[10px] text-zinc-500">tawt / desk</span>
        </div>
        <img src="/app-preview.png" alt="Tawt showing a completed paper trade card with its verdict, spend and module findings" className="w-full" />
        <div
          className="spotlight pointer-events-none absolute h-64 w-64 rounded-full opacity-40 blur-2xl"
          style={{ background: "radial-gradient(circle, rgba(232,179,106,0.35), transparent 65%)" }}
        />
      </div>
      <div className="mt-3 text-right font-mono text-[11px] text-zinc-500">
        product interface · live purchase and verification flow
      </div>
    </section>
  );
}
