export default function ProductFrame() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-14 pt-24" style={{ perspective: "1200px" }}>
      <div className="product-frame relative overflow-hidden rounded-xl border border-white/10 bg-[#0c0d0f]/85 shadow-[0_30px_90px_rgba(0,0,0,.5)]">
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
