import { QUESTIONS } from "./data";

export default function Questions() {
  return (
    <section id="product" className="border-t border-zinc-900/80">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">How it works</div>
        <h2 className="mt-4 max-w-xl text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
          A desk that shows its work.
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-400">
          Five questions stand between the cargo and the trade. Each one is bought, priced and kept.
        </p>
        <div className="mt-10">
          {QUESTIONS.map((item) => (
            <div
              key={item.n}
              className="question-row grid gap-4 border-t border-zinc-800/80 py-7 md:grid-cols-[64px_minmax(0,1fr)_minmax(0,0.95fr)] md:items-baseline"
            >
              <span className="font-mono text-[11px] text-[var(--amber)]/90">{item.n}</span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{item.name}</p>
                <h3 className="mt-2 max-w-xl text-xl font-medium tracking-tight text-zinc-100 sm:text-2xl">{item.question}</h3>
              </div>
              <div className="md:pl-6">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 font-mono text-[10px] ${
                    item.ok ? "border-emerald-400/30 text-emerald-300/90" : "border-white/15 text-zinc-400"
                  }`}
                >
                  {item.status}
                </span>
                <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">{item.result}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
