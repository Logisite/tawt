"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

gsap.registerPlugin(ScrollTrigger);

// WebGL only in the browser; no SSR of the canvas.
const AuroraBackground = dynamic(() => import("@/components/AuroraBackground"), { ssr: false });

// Verbatim NP15 day-ahead curve from run 95d51750, bought through Telegraph.
const CURVE = [
  43.43032, 42.35228, 42.45239, 42.29, 42.43925, 42.94918, 45.01083, 46.85113,
  44.57466, 43.93552, 40.92992, 41.16964, 39.85, 41.31835, 41.78385, 44.82466,
  47.58155, 49.50894, 47.47441, 47.05732, 46.24359, 46.20179, 46.27413, 45.5029,
];
const HASH_BE = 43.73;
const AI_LEASE = 139.52;

const RECEIPT_ROWS: Array<[string, string, string]> = [
  ["hashprice", "txlens", "$0.01"],
  ["lease", "txlens", "$0.01"],
  ["fx", "intent-miner", "$0.01"],
  ["LMP 00", "6094", "$0.01"],
  ["LMP 01", "6094", "$0.01"],
  ["LMP 02", "6094", "$0.01"],
];

const FEATURES = [
  {
    n: "01",
    title: "Buys the inputs",
    body: "Freight queues, vessel state, storm alerts, registry records, sanctions, observed prices and day-ahead power are purchased through Telegraph. No API key reaches the browser.",
  },
  {
    n: "02",
    title: "Computes the call",
    body: "Each bought field becomes a signal on one composite. The desk computes expected profit and loss, subtracts intelligence spend, and reports profit and loss per dollar of intelligence. Unpriced fields stay NO QUOTE.",
  },
  {
    n: "03",
    title: "Proves every number",
    body: "One receipt per paid call, with miner, amount and signal hash. Verify any hash against the Telegraph devnode from inside the app.",
  },
];

const STATS = [
  { count: 14, decimals: 0, prefix: "", suffix: "", label: "paid calls in the last run" },
  { count: 5, decimals: 0, prefix: "", suffix: "", label: "modules connected" },
  { count: 0.07, decimals: 2, prefix: "$", suffix: "", label: "spent of a $0.50 budget" },
  { count: 7, decimals: 0, prefix: "", suffix: "", label: "signal hashes recorded" },
];

export default function Landing() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Mask and blur word reveal, each word unmasked independently.
        gsap.from(".hero-word-inner", {
          yPercent: 115,
          filter: "blur(8px)",
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.05,
        });

        // 2. Custom cursor spotlight + tilt on the product frame.
        const frame = root.current?.querySelector<HTMLElement>(".product-frame");
        const spotlight = root.current?.querySelector<HTMLElement>(".spotlight");
        if (frame && spotlight) {
          const moveX = gsap.quickTo(spotlight, "x", { duration: 0.55, ease: "power3.out" });
          const moveY = gsap.quickTo(spotlight, "y", { duration: 0.55, ease: "power3.out" });
          const tiltX = gsap.quickTo(frame, "rotationX", { duration: 0.6, ease: "power3.out" });
          const tiltY = gsap.quickTo(frame, "rotationY", { duration: 0.6, ease: "power3.out" });
          frame.addEventListener("pointermove", (event) => {
            const r = frame.getBoundingClientRect();
            const px = event.clientX - r.left;
            const py = event.clientY - r.top;
            moveX(px);
            moveY(py);
            tiltY(((px / r.width) - 0.5) * 3);
            tiltX(((py / r.height) - 0.5) * -3);
          });
          frame.addEventListener("pointerleave", () => {
            moveX(-400); moveY(-400); tiltX(0); tiltY(0);
          });
          gsap.set(spotlight, { x: -400, y: -400 });
        }

        // 3. Data-driven signal trace: the real 24-hour curve draws itself on scroll.
        const trace = root.current?.querySelector<SVGPathElement>(".trace-line");
        if (trace) {
          const length = trace.getTotalLength();
          gsap.set(trace, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(trace, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".signal-trace",
              start: "top 85%",
              end: "bottom 45%",
              scrub: 0.6,
            },
          });
        }
        gsap.fromTo(
          ".trace-bar",
          { scaleY: 0, transformOrigin: "bottom center" },
          {
            scaleY: 1,
            ease: "none",
            stagger: { each: 0.012 },
            scrollTrigger: {
              trigger: ".signal-trace",
              start: "top 85%",
              end: "bottom 45%",
              scrub: 0.6,
            },
          },
        );

        // 4. Receipt cascade, then a one-shot settle pulse per row.
        gsap.from(".receipt-row", {
          y: 14,
          opacity: 0,
          duration: 0.5,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".receipt-cascade", start: "top 88%", once: true },
          onComplete: () => {
            gsap.to(".receipt-row", {
              backgroundColor: "rgba(16,185,129,0.10)",
              duration: 0.22,
              yoyo: true,
              repeat: 1,
              stagger: 0.04,
            });
          },
        });

        // 5. Odometer stats, only once in view.
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const decimals = Number(el.dataset.decimals ?? 0);
          const prefix = el.dataset.prefix ?? "";
          const suffix = el.dataset.suffix ?? "";
          ScrollTrigger.create({
            trigger: el,
            start: "top 92%",
            once: true,
            onEnter: () => {
              const counter = { value: 0 };
              gsap.to(counter, {
                value: target,
                duration: 1.5,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = `${prefix}${counter.value.toFixed(decimals)}${suffix}`;
                },
              });
            },
          });
        });

        // 6. Frame entrance and feature reveal.
        gsap.from(".product-frame", {
          y: 46,
          opacity: 0.5,
          scale: 0.97,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".product-frame", start: "top 88%", once: true },
        });
        gsap.from(".feature-card", {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: ".feature-grid", start: "top 85%", once: true },
        });
      });

      return () => media.revert();
    },
    { scope: root },
  );

  const W = 1000;
  const H = 190;
  const lo = 38;
  const hi = 51;
  const x = (i: number) => (i / 23) * (W - 24) + 12;
  const y = (v: number) => 12 + ((hi - v) / (hi - lo)) * (H - 40);
  const points = CURVE.map((v, i) => `${x(i)},${y(v)}`).join(" ");

  return (
    <div ref={root} className="min-h-screen bg-[#08090a] text-zinc-200">
      <SiteHeader />

      <section className="relative overflow-hidden border-b border-zinc-900">
        <div className="pointer-events-none absolute inset-0 opacity-90"><AuroraBackground /></div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,9,10,0.72)_0%,rgba(8,9,10,0.10)_38%,rgba(8,9,10,0.90)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(63,63,70,0.22),transparent_65%)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-24 sm:pt-32">
          <div className="text-[11px] uppercase tracking-[0.22em] text-zinc-600">
            Telegraph Hackathon · Season II · Mission 08
          </div>
          <h1 className="mt-6 max-w-3xl text-5xl font-medium leading-[1.05] tracking-tight text-zinc-50 sm:text-7xl">
            {"Every trade, every receipt, one defensible decision.".split(" ").map((word, i) => (
              <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                <span className="hero-word-inner inline-block">{word}&nbsp;</span>
              </span>
            ))}
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-zinc-500">
            Tawt buys freight, weather, counterparty, price and power intelligence through Telegraph, then returns a paper trade card with expected profit and loss, the exact cost of that intelligence, and a receipt behind every input.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/app" className="rounded-full bg-zinc-100 px-5 py-2 text-sm font-medium text-zinc-900 hover:bg-white">Open the app</Link>
            <Link href="/docs" className="rounded-full border border-zinc-800 px-5 py-2 text-sm text-zinc-300 hover:border-zinc-600">Read the docs</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14" style={{ perspective: "1200px" }}>
        <div className="product-frame relative overflow-hidden rounded-lg border border-zinc-800 bg-[#0c0d0f]">
          <div className="flex h-8 items-center gap-1.5 border-b border-zinc-800 px-3">
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="ml-3 font-mono text-[10px] text-zinc-600">tawt / schedule</span>
          </div>
          <img src="/app-preview.png" alt="Tawt showing a completed allocation schedule and receipt ledger" className="w-full" />
          <div className="spotlight pointer-events-none absolute h-64 w-64 rounded-full opacity-40 blur-2xl"
            style={{ background: "radial-gradient(circle, rgba(96,165,250,0.35), transparent 65%)" }} />
        </div>
        <div className="mt-3 text-right font-mono text-[11px] text-zinc-600">
          product interface · live purchase and verification flow
        </div>
      </section>

      <section className="signal-trace border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <span className="text-[11px] uppercase tracking-[0.2em] text-zinc-600">Signal trace · NP15 · 27 Nov</span>
            <span className="font-mono text-[11px] text-zinc-600">24 receipted hours · hash $43.73 · lease $139.52 per MWh</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" aria-label="Real day-ahead LMP curve with hash break-even and AI lease lines">
            <line x1="12" x2={W - 12} y1={y(HASH_BE)} y2={y(HASH_BE)} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="6 5" />
            {CURVE.map((v, i) => (
              <rect key={i} className="trace-bar" x={x(i) - 7} y={Math.min(y(v), y(HASH_BE))} width="14"
                height={Math.max(2, Math.abs(y(v) - y(HASH_BE)))} rx="2"
                fill={v > HASH_BE ? "#b91c1c" : "#15803d"} opacity="0.75" />
            ))}
            <polyline className="trace-line" points={points} fill="none" stroke="#f4f4f5" strokeWidth="2" strokeLinejoin="round" />
            <text x="16" y={y(HASH_BE) - 6} fill="#fbbf24" fontSize="11">hash break-even</text>
          </svg>
        </div>
      </section>

      <section id="product" className="border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-600">How it works</div>
          <h2 className="mt-4 max-w-xl text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">A desk that shows its work.</h2>
          <div className="feature-grid mt-12 grid gap-px overflow-hidden rounded-lg border border-zinc-800 bg-zinc-800 md:grid-cols-3">
            {FEATURES.map((feature) => (
              <div key={feature.n} className="feature-card bg-[#08090a] p-6">
                <div className="font-mono text-[11px] text-zinc-600">{feature.n}</div>
                <h3 className="mt-5 text-lg text-zinc-100">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-500">{feature.body}</p>
                {feature.n === "03" && (
                  <div className="receipt-cascade mt-5 border-t border-zinc-900 pt-3 font-mono text-[10px]">
                    {RECEIPT_ROWS.map(([label, miner, amount], i) => (
                      <div key={i} className="receipt-row flex justify-between border-b border-zinc-900 py-1.5 text-zinc-500">
                        <span>{label}</span><span>{miner}</span><span className="text-zinc-300">{amount}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="proof" className="border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-600">Proof of purchase</div>
          <h2 className="mt-4 max-w-xl text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">The evidence is part of the product.</h2>
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-zinc-800 bg-zinc-800 md:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="bg-[#08090a] p-6">
                <div className="font-mono text-2xl text-zinc-100"
                  data-count={stat.count} data-decimals={stat.decimals} data-prefix={stat.prefix} data-suffix={stat.suffix}>
                  {stat.prefix}{stat.count.toFixed(stat.decimals)}{stat.suffix}
                </div>
                <div className="mt-2 text-xs text-zinc-600">{stat.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 font-mono text-[11px] leading-5 text-zinc-600">
            run 417431ea-9eab-4c06-a832-6bc3e1f84b5 · 14 paid calls · 7 payment rows
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <video controls className="w-full rounded-lg border border-zinc-800" src="/demo-desk.webm" />
            <video autoPlay muted loop playsInline className="w-full rounded-lg border border-zinc-800" src="/receipts-loop.webm" />
          </div>
          <p className="mt-2 font-mono text-[10px] text-zinc-600">Purchase phase shown at 2×; receipt loop at 4×. Verification at normal speed.</p>
        </div>
      </section>

      <section className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-5 py-16">
          <div>
            <h2 className="text-2xl font-medium tracking-tight text-zinc-50">See the schedule.</h2>
            <p className="mt-2 text-sm text-zinc-500">One click buys the data and returns the decision.</p>
          </div>
          <Link href="/app" className="ml-auto rounded-full bg-zinc-100 px-5 py-2 text-sm font-medium text-zinc-900 hover:bg-white">Open the app ↗</Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
