"use client";

import { useMemo, useState } from "react";
import { DEFAULT_SITE } from "@/lib/engine/config";
import type { PlannedCall, Quote, Run, SiteConfig } from "@/lib/engine/types";

type Phase = "empty" | "planning" | "buying" | "complete" | "partial" | "refused" | "error";

const cellClass: Record<string, string> = {
  RUN: "cell-run",
  CURTAIL: "cell-curtail",
  THIN: "cell-thin",
  "NO QUOTE": "cell-none",
};

function money(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

function verdictOf(run: Run | null): string {
  if (!run) return "—";
  if (run.status === "refused") return "REFUSED";
  if (run.status === "failed") return "—";
  const curtailed = run.hours.filter((h) => h.verdict === "CURTAIL");
  if (curtailed.length) return "CURTAIL";
  const priced = run.hours.filter((h) => h.lmpUsdPerMwh !== null).length;
  if (priced >= 18) return "RUN";
  return "PARTIAL";
}

export default function Console() {
  const [site, setSite] = useState<SiteConfig>(DEFAULT_SITE);
  const [phase, setPhase] = useState<Phase>("empty");
  const [run, setRun] = useState<Run | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [spent, setSpent] = useState(0);
  const [planned, setPlanned] = useState<PlannedCall[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Quote | null>(null);
  const [verification, setVerification] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const priced = run?.hours.filter((h) => h.lmpUsdPerMwh !== null).length ?? 0;
  const curtailHours = useMemo(
    () => run?.hours.filter((h) => h.verdict === "CURTAIL") ?? [],
    [run],
  );
  const blocks = useMemo(() => {
    const found: Array<{ start: number; end: number }> = [];
    let current: { start: number; end: number } | null = null;
    for (const hour of run?.hours ?? []) {
      if (hour.verdict === "CURTAIL") {
        if (!current) current = { start: hour.hour, end: hour.hour + 1 };
        else current.end = hour.hour + 1;
      } else if (current) {
        found.push(current);
        current = null;
      }
    }
    if (current) found.push(current);
    return found.sort((a, b) => (b.end - b.start) - (a.end - a.start));
  }, [run]);
  const mainBlock = blocks[0];
  const window = mainBlock
    ? `${String(mainBlock.start).padStart(2, "0")}:00–${String(mainBlock.end).padStart(2, "0")}:00 · ${mainBlock.end - mainBlock.start} hours`
    : null;

  async function build() {
    setError(null);
    setVerification(null);
    setQuotes([]);
    setRun(null);
    setSpent(0);
    setPhase("planning");
    try {
      const response = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site, clientRunId: crypto.randomUUID() }),
      });
      if (!response.ok || !response.body) throw new Error(`run failed: HTTP ${response.status}`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let index: number;
        while ((index = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, index);
          buffer = buffer.slice(index + 1);
          if (!line) continue;
          const event = JSON.parse(line);
          if (event.type === "plan") {
            setPlanned(event.calls);
            setPhase("buying");
          } else if (event.type === "quote") {
            setQuotes((current) => [...current, event.quote]);
            setSpent(event.spent);
          } else if (event.type === "done") {
            setRun(event.run);
            setPhase(
              event.run.status === "complete"
                ? "complete"
                : event.run.status === "refused"
                  ? "refused"
                  : event.run.status === "failed"
                    ? "error"
                    : "partial",
            );
          } else if (event.type === "error") {
            setError(event.message);
            setPhase("error");
          }
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setPhase("error");
    }
  }

  async function verify(quote: Quote) {
    if (!quote.signalHash) return;
    setVerifying(true);
    setVerification(null);
    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signalHash: quote.signalHash }),
      });
      setVerification(`HTTP ${response.status}\n${(await response.text()).slice(0, 4000)}`);
    } catch (cause) {
      setVerification(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setVerifying(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1440px] p-4 sm:p-6">
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-700 pb-4">
        <h1 className="text-2xl font-bold tracking-widest">TAWT</h1>
        <button className="rounded border border-slate-600 px-3 py-1 text-sm" onClick={() => setShowConfig((v) => !v)}>
          {site.name} · {site.mw} MW · {site.phs} PH/s
        </button>
        <span className="rounded bg-slate-800 px-3 py-1 text-sm">CAISO {site.zone}</span>
        <span className="rounded bg-slate-800 px-3 py-1 text-sm">{money(site.budgetUsd)}</span>
        <button
          className="ml-auto rounded bg-emerald-600 px-4 py-2 font-semibold disabled:opacity-50"
          onClick={build}
          disabled={phase === "planning" || phase === "buying"}
        >
          {phase === "planning" || phase === "buying" ? "Building…" : "Build schedule"}
        </button>
      </header>

      {showConfig && (
        <section className="mt-4 grid grid-cols-2 gap-3 rounded border border-slate-700 p-4 sm:grid-cols-4">
          <label className="text-sm">Name<input className="mt-1 w-full rounded bg-slate-800 p-2" value={site.name} onChange={(e) => setSite({ ...site, name: e.target.value })} /></label>
          <label className="text-sm">MW<input className="mt-1 w-full rounded bg-slate-800 p-2" type="number" value={site.mw} onChange={(e) => setSite({ ...site, mw: Number(e.target.value) })} /></label>
          <label className="text-sm">PH/s<input className="mt-1 w-full rounded bg-slate-800 p-2" type="number" value={site.phs} onChange={(e) => setSite({ ...site, phs: Number(e.target.value) })} /></label>
          <label className="text-sm">Zone<select className="mt-1 w-full rounded bg-slate-800 p-2" value={site.zone} onChange={(e) => setSite({ ...site, zone: e.target.value as SiteConfig["zone"] })}><option>NP15</option><option>SP15</option><option>ZP26</option></select></label>
          <label className="text-sm">City<input className="mt-1 w-full rounded bg-slate-800 p-2" value={site.city} onChange={(e) => setSite({ ...site, city: e.target.value })} /></label>
          <label className="text-sm">Budget<input className="mt-1 w-full rounded bg-slate-800 p-2" type="number" step="0.01" value={site.budgetUsd} onChange={(e) => setSite({ ...site, budgetUsd: Number(e.target.value) })} /></label>
          <label className="text-sm">Operating day<input className="mt-1 w-full rounded bg-slate-800 p-2" type="date" value={site.operatingDay} onChange={(e) => setSite({ ...site, operatingDay: e.target.value })} /></label>
          <label className="text-sm">Restart cost<input className="mt-1 w-full rounded bg-slate-800 p-2" type="number" value={site.restartCostUsd} onChange={(e) => setSite({ ...site, restartCostUsd: Number(e.target.value) })} /></label>
        </section>
      )}

      {error && <p className="mt-4 rounded border border-red-700 bg-red-950 p-3 text-sm">{error}</p>}
      {phase === "buying" && (
        <p className="mt-4 text-sm text-amber-300" aria-live="polite">
          Buying {quotes.length} of {planned.length || 27} planned calls · {money(spent)} spent
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section>
          <div className="rounded border border-slate-700 p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Verdict</p>
            <p className="text-4xl font-bold">{verdictOf(run)}</p>
            {window && <p className="mt-1 text-lg">{window} PT{curtailHours.length > mainBlock.end - mainBlock.start ? ` · ${curtailHours.length} hours total` : ""}</p>}
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <div><span className="text-slate-400">Savings</span><p className="text-lg">{money(run?.savingsUsd)}</p></div>
              <div><span className="text-slate-400">If today repeats</span><p className="text-lg">{money(run?.annualisedUsd)}</p></div>
              <div><span className="text-slate-400">Break-even LMP</span><p className="text-lg">{run ? money(run.hours[0]?.breakEvenLmp) : "—"}/MWh</p></div>
              <div><span className="text-slate-400">Data cost</span><p className="text-lg">{money(spent)} of {money(site.budgetUsd)}</p></div>
            </div>
          </div>

          <div className="mt-4 rounded border border-slate-700 p-4">
            <p className="mb-3 text-sm text-slate-400">24-hour schedule · Pacific time · {priced} of 24 quoted</p>
            <div className="flex h-32 items-end gap-[2px]">
              {(run?.hours ?? Array.from({ length: 24 }, (_, h) => ({ hour: h, verdict: "NO QUOTE", marginUsd: null, lmpUsdPerMwh: null }))).map((hour) => {
                const margin = hour.marginUsd ?? 0;
                const height = Math.min(100, Math.max(4, Math.abs(margin) * 4 + 4));
                return (
                  <div key={hour.hour} className="flex h-full flex-1 flex-col justify-end" title={`${String(hour.hour).padStart(2, "0")}:00 · LMP ${money(hour.lmpUsdPerMwh)} · margin ${money(hour.marginUsd)}`}>
                    <div className={`w-full ${cellClass[hour.verdict] ?? "cell-none"}`} style={{ height: `${height}%` }} />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 grid gap-[2px]" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
              {(run?.hours ?? Array.from({ length: 24 }, (_, h) => ({ hour: h, verdict: "NO QUOTE" }))).map((hour) => (
                <button key={hour.hour} className={`h-8 text-[10px] ${cellClass[hour.verdict] ?? "cell-none"}`} title={`${String(hour.hour).padStart(2, "0")}:00 ${hour.verdict}`} onClick={() => {
                  const q = quotes.find((item) => item.hour === hour.hour);
                  if (q) setSelected(q);
                }}>
                  {hour.verdict === "CURTAIL" ? "CUT" : hour.verdict === "NO QUOTE" ? "—" : hour.verdict === "THIN" ? "THN" : "RUN"}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Assumptions: flat hashprice · full nameplate MW · CAISO day-ahead energy-only · savings measured against the published curve.
          </p>
        </section>

        <aside className="rounded border border-slate-700 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest">Receipts · {quotes.length} items · {money(spent)}</h2>
          <div className="mt-3 max-h-[520px] overflow-auto text-xs">
            {quotes.length === 0 && <p className="text-slate-500">No calls bought yet.</p>}
            {quotes.map((quote) => (
              <button key={quote.id} className="block w-full border-b border-slate-800 py-2 text-left hover:bg-slate-800" onClick={() => setSelected(quote)}>
                <span className="text-slate-400">{quote.hour !== null ? `${String(quote.hour).padStart(2, "0")}:00` : quote.kind}</span>{" "}
                <span>{quote.value?.lmp_usd_per_mwh != null ? money(quote.value.lmp_usd_per_mwh as number) + "/MWh" : quote.kind}</span>{" "}
                <span className="text-slate-400">{quote.minerId ?? "—"}</span>{" "}
                <span>{money(quote.costUsd)}</span>{" "}
                <span className={quote.status === "ok" ? "text-emerald-400" : "text-red-400"}>{quote.status}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>

      {selected && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelected(null)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded border border-slate-600 bg-slate-900 p-4" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{selected.kind} · {selected.intent}</h3>
              <button className="text-slate-400" onClick={() => setSelected(null)}>close</button>
            </div>
            <pre className="mt-3 overflow-auto rounded bg-black p-3 text-xs">{JSON.stringify(selected, null, 2)}</pre>
            <button className="mt-3 rounded bg-emerald-700 px-3 py-2 text-sm disabled:opacity-50" disabled={!selected.signalHash || verifying} onClick={() => verify(selected)}>
              Verify signal
            </button>
            {verification && <pre className="mt-3 overflow-auto rounded bg-black p-3 text-xs">{verification}</pre>}
          </div>
        </div>
      )}
    </main>
  );
}
