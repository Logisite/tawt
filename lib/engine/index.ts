import { randomUUID } from "node:crypto";
import { ask, blockTipHeight } from "../telegraph/client";
import { parseReply } from "../telegraph/parse";
import { allocateVerdicts, breakEvenLmp, marginForHour, revenuePerHour, round2, savingsUsd } from "./math";
import { deriveLeaseRate } from "./lease";
import { executePlan } from "./execute";
import { hourStartUtc, planPurchases } from "./planner";
import type { HourDecision, Quote, Run, RunEvent, SiteConfig } from "./types";

function makeQuote(kind: Quote["kind"], intent: string, id: string): Quote {
  return {
    id,
    kind,
    intent,
    params: {},
    hour: null,
    status: "failed",
    value: null,
    raw: null,
    minerId: null,
    costUsd: 0,
    durationMs: null,
    signalHash: null,
    payments: [],
    delivery: null,
    error: "not bought",
  };
}

export async function buildRun(
  site: SiteConfig,
  clientRunId: string,
  onEvent?: (event: RunEvent) => void,
): Promise<Run> {
  const createdAt = new Date().toISOString();
  const height = await blockTipHeight();
  const plan = planPurchases(site, height, false);

  if (plan.refused) {
    const run: Run = {
      id: randomUUID(),
      clientRunId,
      createdAt,
      site,
      hashpriceUsdPerPhDay: null,
      leaseUsdPerMwHour: null,
      leaseSource: null,
      hours: [],
      savingsUsd: 0,
      annualisedUsd: 0,
      costUsd: 0,
      budgetUsd: site.budgetUsd,
      status: "refused",
      quotes: [],
      notes: [plan.note ?? "Budget refused."],
      replay: false,
    };
    onEvent?.({ type: "done", run });
    return run;
  }

  onEvent?.({ type: "plan", calls: plan.calls, budgetUsd: site.budgetUsd });

  let spent = 0;
  const emit = (quote: Quote, total: number) => {
    spent = total;
    onEvent?.({ type: "quote", quote, spent: total });
  };

  const fixedCalls = plan.calls.filter((c) => c.kind !== "lmp");
  const lmpCalls = plan.calls.filter((c) => c.kind === "lmp");
  const quotes = await executePlan(fixedCalls, {
    budgetUsd: site.budgetUsd,
    concurrency: 1,
    onQuote: emit,
  });

  const hashQuote = quotes.find((q) => q.kind === "hashprice" && q.status === "ok");
  let hashpriceUsd = typeof hashQuote?.value?.hashprice_usd_per_ph_day === "number"
    ? (hashQuote.value.hashprice_usd_per_ph_day as number)
    : null;
  const notes: string[] = [];

  const leaseQuote = quotes.find((q) => q.kind === "lease" && q.status === "ok");
  const derivedLease = leaseQuote?.raw ? deriveLeaseRate(leaseQuote.raw) : { rate: null, source: null };
  const leaseRate = derivedLease.rate;
  const leaseSource = derivedLease.source;
  notes.push(
    leaseRate !== null && leaseSource
      ? `AI lease comparable: ${leaseSource} → $${leaseRate}/MW-hour, derived from a bought WebSearch answer.`
      : "AI lease comparable unavailable; allocation falls back to mine-or-curtail.",
  );

  if (hashpriceUsd === null) {
    const sats = hashQuote?.value?.hashprice_sats_per_ph_day;
    if (typeof sats === "number" && sats > 0) {
      try {
        const raw = await ask("CRYPTO_PRICE_USD", { symbol: "BTC" });
        const parsed = parseReply(raw, "fx");
        const fxQuote: Quote = {
          ...makeQuote("fx", "CRYPTO_PRICE_USD", "fx"),
          status: parsed.status,
          value: parsed.value,
          raw: raw as Record<string, unknown>,
          costUsd: parsed.costUsd,
          signalHash: parsed.signalHash,
          payments: parsed.payments,
          error: parsed.error,
        };
        quotes.push(fxQuote);
        spent += fxQuote.costUsd;
        onEvent?.({ type: "quote", quote: fxQuote, spent });
        if (typeof parsed.value?.price_usd === "number") {
          hashpriceUsd = (sats / 1e8) * (parsed.value.price_usd as number);
          notes.push("USD hashprice derived from sats and a BTC/USD quote.");
        }
      } catch (error) {
        notes.push(`BTC/USD fallback failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }
  if (plan.note) notes.push(plan.note);

  if (hashpriceUsd === null || hashpriceUsd <= 0) {
    const run: Run = {
      id: randomUUID(),
      clientRunId,
      createdAt,
      site,
      hashpriceUsdPerPhDay: null,
      leaseUsdPerMwHour: null,
      leaseSource: null,
      hours: [],
      savingsUsd: 0,
      annualisedUsd: 0,
      costUsd: round2(spent),
      budgetUsd: site.budgetUsd,
      status: "failed",
      quotes,
      notes: [...notes, "Hashprice unavailable: cannot price a decision."],
      replay: false,
    };
    onEvent?.({ type: "done", run });
    return run;
  }

  const lmpQuotes = await executePlan(lmpCalls, {
    budgetUsd: site.budgetUsd,
    initialSpent: spent,
    onQuote: emit,
  });
  quotes.push(...lmpQuotes);

  const be = breakEvenLmp(hashpriceUsd, site.phs, site.mw);
  const rows = Array.from({ length: 24 }, (_, hour) => {
    const quote = lmpQuotes.find((q) => q.hour === hour && q.status === "ok");
    const lmp = typeof quote?.value?.lmp_usd_per_mwh === "number"
      ? (quote.value.lmp_usd_per_mwh as number)
      : null;
    return { hour, lmpUsdPerMwh: lmp, quoteId: quote?.id ?? null };
  });
  const verdicts = allocateVerdicts(rows, be, leaseRate);

  const hours: HourDecision[] = rows.map((row, i) => ({
    hour: row.hour,
    hourStartUtc: hourStartUtc(site.operatingDay, row.hour),
    hourStartLocal: `${site.operatingDay}T${String(row.hour).padStart(2, "0")}:00:00`,
    lmpUsdPerMwh: row.lmpUsdPerMwh,
    leaseMarginUsd: row.lmpUsdPerMwh === null || leaseRate === null ? null : round2(leaseRate - row.lmpUsdPerMwh),
    revenueUsd: row.lmpUsdPerMwh === null ? null : round2(revenuePerHour(hashpriceUsd, site.phs)),
    powerCostUsd: row.lmpUsdPerMwh === null ? null : round2(row.lmpUsdPerMwh * site.mw),
    marginUsd: row.lmpUsdPerMwh === null ? null : round2(marginForHour(row.lmpUsdPerMwh, hashpriceUsd, site.phs, site.mw)),
    breakEvenLmp: round2(be),
    verdict: verdicts[i],
    quoteId: row.quoteId,
  }));

  const saving = round2(savingsUsd(hours, site.mw, site.restartCostUsd));
  const priced = hours.filter((h) => h.lmpUsdPerMwh !== null).length;
  const failed = quotes.some((q) => q.status === "failed" || q.status === "unknown");

  const run: Run = {
    id: randomUUID(),
    clientRunId,
    createdAt,
    site,
    hashpriceUsdPerPhDay: round2(hashpriceUsd),
    leaseUsdPerMwHour: leaseRate,
    leaseSource: leaseSource,
    hours,
    savingsUsd: saving,
    annualisedUsd: round2(saving * 365),
    costUsd: round2(quotes.reduce((sum, q) => sum + q.costUsd, 0)),
    budgetUsd: site.budgetUsd,
    status: priced === 24 && !failed ? "complete" : "partial",
    quotes,
    notes,
    replay: false,
  };
  onEvent?.({ type: "done", run });
  return run;
}
