"use client";

import { useEffect } from "react";
import { stage } from "@/components/scene/stage";
import { QUESTIONS } from "./data";

export default function Questions() {
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const panels = [...document.querySelectorAll<HTMLElement>("[data-glass-frame]")];
      if (!panels.length) return;
      const first = panels[0].getBoundingClientRect();
      const height = Math.max(...panels.map((panel) => panel.getBoundingClientRect().height));
      stage.glassRect =
        window.innerWidth >= 768 ? { x: first.left, y: first.top, w: first.width, h: height } : null;
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
      stage.glassRect = null;
    };
  }, []);

  return (
    <div id="product" className="relative h-[520vh]">
      <section className="sticky top-0 flex h-screen items-center overflow-hidden px-5">
        <div className="aurora-scrim" aria-hidden />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="mb-7 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">
            <span className="text-[var(--amber)]">02</span>
            <span className="h-px w-10 bg-white/20" />
            <span>Five questions</span>
          </div>

          <div className="relative min-h-[380px] sm:min-h-[420px]">
            {QUESTIONS.map((item, index) => (
              <article key={item.n} className="question-panel absolute inset-x-0 top-0" data-mode={index}>
                <div
                  data-glass-frame
                  className="glass-fallback min-h-[340px] max-w-2xl rounded-[28px] border border-white/15 p-6 sm:min-h-[380px] sm:p-9"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] text-[var(--amber)]">{item.n} / 05</span>
                    <span
                      className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${
                        item.ok ? "border-emerald-300/30 text-emerald-200/90" : "border-white/15 text-zinc-400"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">{item.name}</p>
                  <h2 className="mt-3 text-[clamp(2.1rem,4.6vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-zinc-50">
                    {item.question}
                  </h2>
                  <p className="mt-5 max-w-lg text-[15px] leading-7 text-zinc-300">{item.result}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[9px] uppercase tracking-[0.25em] text-zinc-500 md:flex">
          <span>Keep scrolling</span>
          <span className="h-7 w-px bg-gradient-to-b from-white/30 to-transparent" />
        </div>
      </section>
    </div>
  );
}
