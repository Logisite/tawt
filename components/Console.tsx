"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MarginChart from "@/components/MarginChart";
import DeskPanel from "@/components/DeskPanel";
import { DEFAULT_SITE } from "@/lib/engine/config";
import { DEFAULT_TRADE, MODULES } from "@/lib/desk/modules";
import type { PlannedCall, Quote, Run, SiteConfig, Zone } from "@/lib/engine/types";
import type { DeskRun, ModuleKey, TradeInput } from "@/lib/desk/types";

type Phase = "empty" | "planning" | "buying" | "complete" | "partial" | "refused" | "error";

const cellClass: Record<string, string> = {
  HASH: "bg-emerald-700",
  LEASE: "bg-blue-700",
  CURTAIL: "bg-red-700",
  THIN: "bg-amber-700",
  "NO QUOTE": "bg-zinc-800",
};

function money(n: number | null | undefined): string {
  if (n === null || n === undefined) return "-";
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

function verdictOf(run: Run | null): string {
  if (!run) return "-";
  if (run.status === "refused") return "REFUSED";
  if (run.status === "failed") return "-";
  const h = run.hours;
  const hash = h.filter((x) => x.verdict === "HASH").length;
  const lease = h.filter((x) => x.verdict === "LEASE").length;
  if (hash > 0 && lease > 0) return "ALLOCATE";
  if (lease > 0) return "LEASE";
  if (hash > 0) return "HASH";
  return "CURTAIL";
}

function Property({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <span className="text-[11px] text-zinc-500">{label}</span>
      <span className={`text-right text-xs text-zinc-200 ${mono ? "font-mono tabular-nums" : ""}`}>{value}</span>
    </div>
  );
}

export default function Console() {
  const [site, setSite] = useState<SiteConfig>(DEFAULT_SITE);
  const [trade, setTrade] = useState<TradeInput>(DEFAULT_TRADE);
  const [mode, setMode] = useState<"desk" | "power">("desk");
  const [phase, setPhase] = useState<Phase>("empty");
  const [run, setRun] = useState<DeskRun | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [spent, setSpent] = useState(0);
  const [planned, setPlanned] = useState<PlannedCall[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Quote | null>(null);
  const [verification, setVerification] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetch("/api/runs")
      .then((response) => response.json())
      .then((list: DeskRun[]) => {
        const latest = list.find((item) => item.tradeCard) ?? list[0];
        if (!latest) return;
        setRun(latest);
        setQuotes(latest.quotes);
        setSpent(latest.costUsd);
        setPhase(latest.status === "complete" ? "complete" : "partial");
      })
      .catch(() => undefined);
  }, []);

  const priced = run?.hours.filter((h) => h.lmpUsdPerMwh !== null).length ?? 0;
  const curtailHours = useMemo(() => run?.hours.filter((h) => h.verdict === "CURTAIL") ?? [], [run]);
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
  const split = run
    ? ["HASH", "LEASE", "CURTAIL"]
        .map((v) => `${v} ${run.hours.filter((h) => h.verdict === v).length}h`)
        .join(" · ")
    : "";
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
        body: JSON.stringify(mode === "desk" ? { trade, clientRunId: crypto.randomUUID() } : { site, clientRunId: crypto.randomUUID() }),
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
          if (event.type === "plan") { setPlanned(event.calls); setPhase("buying"); }
          else if (event.type === "quote") { setQuotes((c) => [...c, event.quote]); setSpent(event.spent); }
          else if (event.type === "done") {
            setRun(event.run);
            setPhase(event.run.status === "complete" ? "complete" : event.run.status === "refused" ? "refused" : event.run.status === "failed" ? "error" : "partial");
          } else if (event.type === "error") { setError(event.message); setPhase("error"); }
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

  const emptyHours = Array.from({ length: 24 }, (_, h) => ({ hour: h, verdict: "NO QUOTE", lmpUsdPerMwh: null, quoteId: null }));

  return (
    <div className="flex min-h-screen bg-[#08090a] text-zinc-200">
      <aside className="hidden w-44 shrink-0 flex-col border-r border-zinc-800/80 px-3 py-4 sm:flex">
        <div className="px-2 text-sm font-semibold tracking-wide text-zinc-100">TAWT</div>
        <div className="mt-6 space-y-0.5 text-xs">
          {[["Overview", "#verdict"], ["Schedule", "#schedule"], ["Receipts", "#receipts"]].map(([label, href]) => (
            <a key={label} href={href} className="block rounded px-2 py-1.5 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200">{label}</a>
          ))}
        </div>
        <div className="mt-auto space-y-2 px-2 text-[11px] text-zinc-600">
          <div className="text-zinc-500">SITE</div>
          <div>{site.name}</div>
          <div className="font-mono">{site.mw} MW · {site.phs} PH/s</div>
          <div className="font-mono">CAISO {site.zone}</div>
          <div className="pt-3 text-zinc-600">Telegraph · Sepolia</div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-12 items-center gap-2 border-b border-zinc-800/80 px-3 text-xs sm:gap-3 sm:px-5">
          <div className="flex rounded border border-zinc-800 p-0.5">
            <button className={`rounded px-2 py-1 ${mode === "desk" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500"}`} onClick={() => setMode("desk")}>Desk</button>
            <button className={`rounded px-2 py-1 ${mode === "power" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500"}`} onClick={() => setMode("power")}>Power</button>
          </div>
          <span className="hidden truncate text-zinc-500 sm:inline">{mode === "desk" ? `${trade.route} · ${trade.counterparty}` : `${site.name} / ${site.zone}`}</span>
          <button className="ml-1 rounded px-1.5 py-1 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200 sm:ml-2 sm:px-2" onClick={() => setShowConfig((v) => !v)}>Configure</button>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden font-mono text-zinc-500 md:inline">{money(mode === "desk" ? trade.budgetUsd : site.budgetUsd)} budget</span>
            <Button size="sm" className="h-7 whitespace-nowrap bg-zinc-100 px-2 text-zinc-900 hover:bg-white" onClick={build} disabled={phase === "planning" || phase === "buying"}>
              {phase === "planning" || phase === "buying" ? "Building…" : <><span className="sm:hidden">Build</span><span className="hidden sm:inline">{mode === "desk" ? "Build trade" : "Build schedule"}</span></>}
            </Button>
          </div>
        </header>

        {showConfig && mode === "desk" && (
          <div className="border-b border-zinc-800/80 px-5 py-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <label className="text-[11px] text-zinc-500">Commodity<Input className="mt-1 h-8" value={trade.commodity} onChange={(e) => setTrade({ ...trade, commodity: e.target.value })} /></label>
              <label className="text-[11px] text-zinc-500">Route<Input className="mt-1 h-8" value={trade.route} onChange={(e) => setTrade({ ...trade, route: e.target.value })} /></label>
              <label className="text-[11px] text-zinc-500">Counterparty<Input className="mt-1 h-8" value={trade.counterparty} onChange={(e) => setTrade({ ...trade, counterparty: e.target.value })} /></label>
              <label className="text-[11px] text-zinc-500">Jurisdiction<Input className="mt-1 h-8" value={trade.jurisdiction} onChange={(e) => setTrade({ ...trade, jurisdiction: e.target.value })} /></label>
              <label className="text-[11px] text-zinc-500">Volume<Input className="mt-1 h-8" type="number" value={trade.volume} onChange={(e) => setTrade({ ...trade, volume: Number(e.target.value) })} /></label>
              <label className="text-[11px] text-zinc-500">Entry USD<Input className="mt-1 h-8" type="number" value={trade.entryUsd} onChange={(e) => setTrade({ ...trade, entryUsd: Number(e.target.value) })} /></label>
              <label className="text-[11px] text-zinc-500">Expected exit<Input className="mt-1 h-8" type="number" value={trade.expectedExitUsd} onChange={(e) => setTrade({ ...trade, expectedExitUsd: Number(e.target.value) })} /></label>
              <label className="text-[11px] text-zinc-500">Threshold<Input className="mt-1 h-8" type="number" value={trade.threshold} onChange={(e) => setTrade({ ...trade, threshold: Number(e.target.value) })} /></label>
              <label className="text-[11px] text-zinc-500">Budget<Input className="mt-1 h-8" type="number" step="0.01" value={trade.budgetUsd} onChange={(e) => setTrade({ ...trade, budgetUsd: Number(e.target.value) })} /></label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {(Object.keys(MODULES) as ModuleKey[]).map((key) => (
                <button key={key}
                  className={`rounded-full border px-3 py-1 text-[11px] ${trade.modules.includes(key) ? "border-amber-500 text-amber-300" : "border-zinc-800 text-zinc-500"}`}
                  onClick={() => setTrade({ ...trade, modules: trade.modules.includes(key) ? trade.modules.filter((item) => item !== key) : [...trade.modules, key] })}>
                  {MODULES[key].title}
                </button>
              ))}
            </div>
          </div>
        )}

        {showConfig && mode === "power" && (
          <div className="grid grid-cols-2 gap-3 border-b border-zinc-800/80 px-5 py-4 md:grid-cols-4">
            <label className="text-[11px] text-zinc-500">Name<Input className="mt-1 h-8" value={site.name} onChange={(e) => setSite({ ...site, name: e.target.value })} /></label>
            <label className="text-[11px] text-zinc-500">MW<Input className="mt-1 h-8" type="number" value={site.mw} onChange={(e) => setSite({ ...site, mw: Number(e.target.value) })} /></label>
            <label className="text-[11px] text-zinc-500">PH/s<Input className="mt-1 h-8" type="number" value={site.phs} onChange={(e) => setSite({ ...site, phs: Number(e.target.value) })} /></label>
            <label className="text-[11px] text-zinc-500">Zone
              <Select value={site.zone} onValueChange={(v) => setSite({ ...site, zone: v as Zone })}>
                <SelectTrigger className="mt-1 h-8"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="NP15">NP15</SelectItem><SelectItem value="SP15">SP15</SelectItem><SelectItem value="ZP26">ZP26</SelectItem></SelectContent>
              </Select>
            </label>
            <label className="text-[11px] text-zinc-500">City<Input className="mt-1 h-8" value={site.city} onChange={(e) => setSite({ ...site, city: e.target.value })} /></label>
            <label className="text-[11px] text-zinc-500">Budget<Input className="mt-1 h-8" type="number" step="0.01" value={site.budgetUsd} onChange={(e) => setSite({ ...site, budgetUsd: Number(e.target.value) })} /></label>
            <label className="text-[11px] text-zinc-500">Operating day<Input className="mt-1 h-8" type="date" value={site.operatingDay} onChange={(e) => setSite({ ...site, operatingDay: e.target.value })} /></label>
            <label className="text-[11px] text-zinc-500">Restart cost<Input className="mt-1 h-8" type="number" value={site.restartCostUsd} onChange={(e) => setSite({ ...site, restartCostUsd: Number(e.target.value) })} /></label>
          </div>
        )}

        {error && <div className="border-b border-red-900/60 bg-red-950/30 px-5 py-2 text-xs text-red-400">{error}</div>}
        {phase === "buying" && (
          <div className="border-b border-zinc-800/80 px-5 py-1.5 font-mono text-[11px] text-zinc-500" aria-live="polite">
            buying {quotes.length}/{planned.length || 27} · {money(spent)} spent
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px]">
          <main className="min-w-0 px-6 py-7">
            {run?.tradeCard ? <DeskPanel run={run} /> : (
              <section id="verdict">
                <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">Verdict</div>
                <h1 className="mt-2 text-5xl font-medium tracking-tight text-zinc-50">{verdictOf(run)}</h1>
                <div className="mt-2 text-sm text-zinc-400">
                  {run ? <>{window ? `${window} PT · ` : ""}{split}</> : "No schedule bought yet."}
                </div>
              </section>
            )}

            <section id="schedule" className="mt-7">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">Day-ahead LMP · Pacific time</span>
                <span className="font-mono text-[11px] text-zinc-600">{priced} / {planned.filter((call) => call.kind === "lmp").length || 24} quoted</span>
              </div>
              <div className="border-t border-zinc-800 pt-2">
                <MarginChart hours={run?.hours ?? []} leaseRate={run?.leaseUsdPerMwHour ?? null} />
              </div>
              <div className="mt-1 grid gap-[2px]" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                {(run?.hours ?? emptyHours).map((h) => (
                  <button
                    key={h.hour}
                    className={`h-7 rounded-sm text-[9px] ${cellClass[h.verdict] ?? "bg-zinc-800"}`}
                    title={`${String(h.hour).padStart(2, "0")}:00 ${h.verdict}`}
                    onClick={() => { const q = quotes.find((item) => item.hour === h.hour); if (q) setSelected(q); }}
                  >
                    {h.verdict === "CURTAIL" ? "CUT" : h.verdict === "NO QUOTE" ? "-" : h.verdict === "THIN" ? "THN" : h.verdict === "LEASE" ? "LSE" : "HASH"}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-[10px] text-zinc-600">
                <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-emerald-700" />HASH</span>
                <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-blue-700" />LEASE</span>
                <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-red-700" />CURTAIL</span>
                <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-amber-700" />THIN</span>
                <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-zinc-800" />NO QUOTE</span>
                <span className="ml-auto">flat hashprice · full MW · energy-only</span>
              </div>
            </section>
          </main>

          <aside className="border-t border-zinc-800/80 xl:border-l xl:border-t-0">
            <div className="border-b border-zinc-800/80 px-4 py-3">
              <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">Summary</div>
              <div className="mt-2 divide-y divide-zinc-900">
                <Property label="Savings today" value={money(run?.savingsUsd)} mono />
                <Property label="If today repeats" value={money(run?.annualisedUsd)} mono />
                <Property label="Break-even" value={`${money(run?.hours[0]?.breakEvenLmp ?? null)}/MWh`} mono />
                <Property label="Data cost" value={`${money(spent)} / ${money(site.budgetUsd)}`} mono />
                <Property label="Hashprice" value={run ? `${money(run.hashpriceUsdPerPhDay)}/PH/day` : "-"} mono />
                <Property label="AI lease comparable" value={run?.leaseUsdPerMwHour != null ? `${money(run.leaseUsdPerMwHour)}/MW-h` : "-"} mono />
                {run?.leaseSource && <Property label="Lease derivation" value={run.leaseSource} />}
              </div>
            </div>

            <div id="receipts" className="px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">Receipts</span>
                <span className="font-mono text-[11px] text-zinc-600">{quotes.length} · {money(spent)}</span>
              </div>
              <div className="mt-2 max-h-[520px] overflow-auto">
                {quotes.length === 0 && <p className="py-2 text-xs text-zinc-600">No calls bought yet.</p>}
                {quotes.map((q) => (
                  <button
                    key={q.id}
                    className="grid w-full grid-cols-[42px_1fr_46px_8px] items-center gap-2 border-b border-zinc-900 py-1.5 text-left font-mono text-[11px] hover:bg-zinc-900/60"
                    onClick={() => setSelected(q)}
                    title={`${q.intent} · ${q.signalHash ?? "no signal"} · ${q.error ?? "ok"}`}
                  >
                    <span className="text-zinc-600">{q.hour !== null ? `${String(q.hour).padStart(2, "0")}:00` : q.kind.slice(0, 4)}</span>
                    <span className="truncate text-zinc-300">{q.value?.lmp_usd_per_mwh != null ? `$${(q.value.lmp_usd_per_mwh as number).toFixed(2)}/MWh` : q.kind}</span>
                    <span className="text-right text-zinc-500">{money(q.costUsd)}</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${q.status === "ok" ? "bg-emerald-500" : q.status === "skipped" ? "bg-zinc-700" : "bg-red-500"}`} />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl bg-[#0d0e10]">
          <DialogHeader><DialogTitle className="text-sm font-normal">{selected?.kind} · {selected?.intent}</DialogTitle></DialogHeader>
          <pre className="max-h-80 overflow-auto rounded border border-zinc-800 bg-black p-3 font-mono text-[11px]">{JSON.stringify(selected, null, 2)}</pre>
          <Button size="sm" className="w-fit bg-zinc-100 text-zinc-900" disabled={!selected?.signalHash || verifying} onClick={() => selected && verify(selected)}>Verify signal</Button>
          {verification && <pre className="max-h-80 overflow-auto rounded border border-zinc-800 bg-black p-3 font-mono text-[11px]">{verification}</pre>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
