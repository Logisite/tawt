"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { stage } from "@/components/scene/stage";

const MODULES = [
  { n: "01", title: "Route and cargo", body: "Port queues, vessel state, delay risk", href: "/docs/desk-modules#route-and-cargo" },
  { n: "02", title: "Weather and risk", body: "Storms, site imagery, air quality", href: "/docs/desk-modules#weather-and-physical-risk" },
  { n: "03", title: "Counterparty", body: "Registry, sanctions, invoice, contract", href: "/docs/desk-modules#counterparty-and-compliance" },
  { n: "04", title: "Price and spread", body: "Observed price, FX, macro rate", href: "/docs/desk-modules#price-and-spread" },
  { n: "05", title: "Power and compute", body: "Hash, lease or curtail, hour by hour", href: "/docs/desk-modules#power-and-compute" },
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progress.current) progress.current.style.transform = `scaleX(${value})`;
      if (wrap.current) {
        const rect = wrap.current.getBoundingClientRect();
        stage.navRect = { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onDown = (event: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-white/[0.06]">
        <div ref={progress} className="h-full origin-left bg-[var(--amber)]" style={{ transform: "scaleX(0)" }} />
      </div>
      <div
        ref={wrap}
        className={`relative mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full border px-3 transition-all duration-500 sm:gap-4 sm:px-4 ${
          scrolled || open
            ? "border-white/15 shadow-[0_18px_60px_rgba(0,0,0,.45)]"
            : "border-white/[0.09]"
        } max-md:bg-[#0a0c0e]/85 max-md:backdrop-blur-xl`}
      >

        <Link href="/" className="flex items-center gap-2.5 pl-1">
          <span className="text-[13px] font-semibold tracking-[0.22em] text-zinc-50">TAWT</span>
          <span className="hidden rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] tracking-widest text-zinc-500 sm:inline">
            M08
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 text-[12px] md:flex">
          <button
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-haspopup="true"
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
              open ? "bg-white/[0.06] text-zinc-100" : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            Modules
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`}>
              <path d="M2 4l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
          <a href="/#proof" className="rounded-full px-3 py-1.5 text-zinc-400 transition-colors hover:text-zinc-100">Evidence</a>
          <Link href="/docs" className="rounded-full px-3 py-1.5 text-zinc-400 transition-colors hover:text-zinc-100">Docs</Link>
        </nav>

        <button
          onClick={() => setOpen((value) => !value)}
          className="ml-1 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-zinc-300 md:hidden"
          aria-expanded={open}
        >
          Modules
        </button>

        <Link
          href="/app"
          className="orbit ml-auto inline-flex items-center gap-2 rounded-full bg-[var(--paper)] px-4 py-2 text-[12px] font-medium tracking-tight text-[#0b0b0c] transition-colors hover:bg-white sm:px-5"
        >
          Open the desk
          <span aria-hidden className="text-[13px] leading-none">↗</span>
        </Link>

        {open && (
          <div className="glass-strong absolute left-0 right-0 top-[calc(100%+10px)] overflow-hidden rounded-2xl p-2 md:left-0 md:right-auto md:w-[400px]">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">Five modules, one ledger</span>
              <span className="font-mono text-[10px] text-zinc-600">01 to 05</span>
            </div>
            <div className="space-y-0.5">
              {MODULES.map((module) => (
                <Link
                  key={module.n}
                  href={module.href}
                  onClick={() => setOpen(false)}
                  className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.055]"
                >
                  <span className="mt-0.5 font-mono text-[10px] text-[var(--amber)]/70">{module.n}</span>
                  <span className="min-w-0">
                    <span className="block text-[13px] text-zinc-100">{module.title}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-zinc-500">{module.body}</span>
                  </span>
                  <span aria-hidden className="ml-auto text-zinc-600 transition-transform group-hover:translate-x-0.5">→</span>
                </Link>
              ))}
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-white/[0.07] px-3 py-2.5">
              <Link href="/docs/desk-modules" onClick={() => setOpen(false)} className="text-[11px] text-zinc-400 hover:text-zinc-100">
                Read the module reference
              </Link>
              <Link href="/docs" onClick={() => setOpen(false)} className="text-[11px] text-zinc-400 hover:text-zinc-100 md:hidden">
                Docs
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
