"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MarginChart from "@/components/MarginChart";
import { DEFAULT_SITE } from "@/lib/engine/config";
import type { PlannedCall, Quote, Run, SiteConfig, Zone } from "@/lib/engine/types";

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
  if (run.hours.some((h) => h.verdict === "CURTAIL")) return "CURTAIL";
  return run.hours.filter((h) => h.lmpUsdPerMwh !== null).length >= 18 ? "RUN" : "PARTIAL";
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-medium">{value}</p>
    </div>
  );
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
              event.run.status === "complete" ? "complete"
                : event.run.status === "refused" ? "refused"
                  : event.run.status === "failed" ? "error" : "partial",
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

  const emptyHours = Array.from({ length: 24 }, (_, h) => ({ hour: h, verdict: "NO QUOTE", marginUsd: null, lmpUsdPerMwh: null }));

  return (
    <main className="mx-auto max-w-[1440px] p-4 sm:p-6">
      <header className="flex flex-wrap items-center gap-3 border-b pb-4">
        <h1 className="text-2xl font-bold tracking-widest">TAWT</h1>
        <Button variant="outline" size="sm" onClick={() => setShowConfig((v) => !v)}>
          {site.name} · {site.mw} MW · {site.phs} PH/s
        </Button>
        <Badge variant="secondary">CAISO {site.zone}</Badge>
        <Badge variant="outline">{money(site.budgetUsd)}</Badge>
        <Button className="ml-auto" onClick={build} disabled={phase === "planning" || phase === "buying"}>
          {phase === "planning" || phase === "buying" ? "Building…" : "Build schedule"}
        </Button>
      </header>

      {showConfig && (
        <Card className="mt-4">
          <CardContent className="grid grid-cols-2 gap-3 pt-6 sm:grid-cols-4">
            <label className="text-sm">Name<Input value={site.name} onChange={(e) => setSite({ ...site, name: e.target.value })} /></label>
            <label className="text-sm">MW<Input type="number" value={site.mw} onChange={(e) => setSite({ ...site, mw: Number(e.target.value) })} /></label>
            <label className="text-sm">PH/s<Input type="number" value={site.phs} onChange={(e) => setSite({ ...site, phs: Number(e.target.value) })} /></label>
            <label className="text-sm">Zone
              <Select value={site.zone} onValueChange={(value) => setSite({ ...site, zone: value as Zone })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="NP15">NP15</SelectItem><SelectItem value="SP15">SP15</SelectItem><SelectItem value="ZP26">ZP26</SelectItem></SelectContent>
              </Select>
            </label>
            <label className="text-sm">City<Input value={site.city} onChange={(e) => setSite({ ...site, city: e.target.value })} /></label>
            <label className="text-sm">Budget<Input type="number" step="0.01" value={site.budgetUsd} onChange={(e) => setSite({ ...site, budgetUsd: Number(e.target.value) })} /></label>
            <label className="text-sm">Operating day<Input type="date" value={site.operatingDay} onChange={(e) => setSite({ ...site, operatingDay: e.target.value })} /></label>
            <label className="text-sm">Restart cost<Input type="number" value={site.restartCostUsd} onChange={(e) => setSite({ ...site, restartCostUsd: Number(e.target.value) })} /></label>
          </CardContent>
        </Card>
      )}

      {error && <p className="mt-4 rounded border border-destructive p-3 text-sm">{error}</p>}
      {phase === "buying" && (
        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
          Buying {quotes.length} of {planned.length || 27} planned calls · {money(spent)} spent
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section>
          <Card>
            <CardHeader>
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">Verdict</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{verdictOf(run)}</p>
              {window && <p className="mt-1 text-lg">{window} PT{curtailHours.length > mainBlock.end - mainBlock.start ? ` · ${curtailHours.length} hours total` : ""}</p>}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Metric label="Savings" value={money(run?.savingsUsd)} />
                <Metric label="If today repeats" value={money(run?.annualisedUsd)} />
                <Metric label="Break-even LMP" value={run ? `${money(run.hours[0]?.breakEvenLmp)}/MWh` : "—"} />
                <Metric label="Data cost" value={`${money(spent)} of ${money(site.budgetUsd)}`} />
              </div>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-sm font-normal text-muted-foreground">24-hour schedule · Pacific time · {priced} of 24 quoted</CardTitle>
            </CardHeader>
            <CardContent>
              <MarginChart hours={run?.hours ?? []} />
              <div className="mt-1 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span><i className="mr-1 inline-block h-2 w-3 rounded-sm bg-emerald-600" />RUN · power below break-even</span>
                <span><i className="mr-1 inline-block h-2 w-3 rounded-sm bg-red-600" />CURTAIL · above break-even</span>
                <span><i className="mr-1 inline-block h-2 w-3 rounded-sm bg-amber-600" />THIN · isolated spike</span>
                <span><i className="mr-1 inline-block h-2 w-3 rounded-sm bg-slate-700" />NO QUOTE</span>
              </div>
              <div className="mt-2 grid gap-[2px]" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                {(run?.hours ?? emptyHours).map((hour) => (
                  <Button
                    key={hour.hour}
                    variant="ghost"
                    size="sm"
                    className={`h-8 px-0 text-[10px] ${cellClass[hour.verdict] ?? "cell-none"}`}
                    title={`${String(hour.hour).padStart(2, "0")}:00 ${hour.verdict}`}
                    onClick={() => {
                      const q = quotes.find((item) => item.hour === hour.hour);
                      if (q) setSelected(q);
                    }}
                  >
                    {hour.verdict === "CURTAIL" ? "CUT" : hour.verdict === "NO QUOTE" ? "—" : hour.verdict === "THIN" ? "THN" : "RUN"}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <p className="mt-4 text-xs text-muted-foreground">
            Assumptions: flat hashprice · full nameplate MW · CAISO day-ahead energy-only · savings measured against the published curve.
          </p>
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-widest">Receipts · {quotes.length} items · {money(spent)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[520px] overflow-auto text-xs">
              {quotes.length === 0 && <p className="text-muted-foreground">No calls bought yet.</p>}
              {quotes.map((quote) => (
                <button
                  key={quote.id}
                  className="grid w-full grid-cols-[52px_1fr_58px_44px_10px] items-center gap-2 border-b py-2 text-left font-mono tabular-nums hover:bg-accent"
                  onClick={() => setSelected(quote)}
                  title={`${quote.intent} · ${quote.signalHash ?? "no signal"} · ${quote.error ?? "ok"}`}
                >
                  <span className="text-muted-foreground">{quote.hour !== null ? `${String(quote.hour).padStart(2, "0")}:00` : quote.kind.slice(0, 5)}</span>
                  <span className="truncate">{quote.value?.lmp_usd_per_mwh != null ? `$${(quote.value.lmp_usd_per_mwh as number).toFixed(2)}/MWh` : quote.kind}</span>
                  <span className="truncate text-muted-foreground">{quote.minerId ?? "—"}</span>
                  <span className="text-right">{money(quote.costUsd)}</span>
                  <span className={`h-2 w-2 rounded-full ${quote.status === "ok" ? "bg-emerald-500" : quote.status === "skipped" ? "bg-slate-500" : "bg-red-500"}`} />
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selected?.kind} · {selected?.intent}</DialogTitle>
          </DialogHeader>
          <pre className="max-h-80 overflow-auto rounded bg-muted p-3 text-xs">{JSON.stringify(selected, null, 2)}</pre>
          <Button disabled={!selected?.signalHash || verifying} onClick={() => selected && verify(selected)}>Verify signal</Button>
          {verification && <pre className="max-h-80 overflow-auto rounded bg-muted p-3 text-xs">{verification}</pre>}
        </DialogContent>
      </Dialog>
    </main>
  );
}
