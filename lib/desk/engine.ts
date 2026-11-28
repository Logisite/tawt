import { randomUUID } from "node:crypto";
import { ask, blockTipHeight } from "../telegraph/client";
import { parseReply } from "../telegraph/parse";
import { deriveLeaseRate } from "../engine/lease";
import { allocateVerdicts, breakEvenLmp, marginForHour, revenuePerHour, round2, savingsUsd } from "../engine/math";
import { executePlan } from "../engine/execute";
import { hourStartUtc } from "../engine/planner";
import type { HourDecision, Quote, Run } from "../engine/types";
import { buildTradeCard } from "./evidence";
import { planDeskRun } from "./planner";
import type { DeskEvent, DeskRun, TradeInput } from "./types";

export async function buildDeskRun(
  trade: TradeInput,
  clientRunId: string,
  onEvent?: (event: DeskEvent) => void,
): Promise<DeskRun> {
  const createdAt = new Date().toISOString();
  const height = await blockTipHeight();
  const plan = planDeskRun(trade, height);

  if (plan.refused) {
    const run: DeskRun = {
      id: randomUUID(), clientRunId, createdAt, site: trade.site,
      hashpriceUsdPerPhDay: null, leaseUsdPerMwHour: null, leaseSource: null,
      hours: [], savingsUsd: 0, annualisedUsd: 0, costUsd: 0,
      budgetUsd: trade.budgetUsd, status: "refused", quotes: [],
      notes: [plan.note ?? "Budget refused."], replay: false,
      tradeInput: trade,
    };
    onEvent?.({ type: "done", run });
    return run;
  }

  onEvent?.({ type: "plan", calls: plan.calls, budgetUsd: trade.budgetUsd });
  let spent = 0;
  const quotes = await executePlan(plan.calls, {
    budgetUsd: trade.budgetUsd,
    deadlineMs: 58_000,
    concurrency: 4,
    onQuote: (quote, total) => {
      spent = total;
      onEvent?.({ type: "quote", quote, spent: total });
    },
  });

  const notes: string[] = [];
  if (plan.note) notes.push(plan.note);

  const hashQuote = quotes.find((quote) => quote.kind === "hashprice" && quote.status === "ok");
  let hashpriceUsd = typeof hashQuote?.value?.hashprice_usd_per_ph_day === "number"
    ? (hashQuote.value.hashprice_usd_per_ph_day as number)
    : null;
  if (hashpriceUsd === null) {
    const sats = hashQuote?.value?.hashprice_sats_per_ph_day;
    if (typeof sats === "number" && sats > 0) {
      try {
        const raw = await ask("CRYPTO_PRICE_USD", { symbol: "BTC" });
        const parsed = parseReply(raw, "fx");
        spent += parsed.costUsd;
        if (typeof parsed.value?.price_usd === "number") {
          hashpriceUsd = (sats / 1e8) * (parsed.value.price_usd as number);
          notes.push("USD hashprice derived from sats and a bought BTC quote.");
        }
      } catch (error) {
        notes.push(`BTC fallback failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  const leaseQuote = quotes.find((quote) => quote.kind === "lease" && quote.status === "ok");
  const lease = leaseQuote?.raw ? deriveLeaseRate(leaseQuote.raw) : { rate: null, source: null };
  const leaseRate = lease.rate;
  const leaseSource = lease.source;
  notes.push(leaseRate !== null && leaseSource
    ? `AI lease comparable: ${leaseSource} gives $${leaseRate}/MW-hour.`
    : "AI lease comparable unavailable. Allocation uses hash or curtail only.");

  let hours: HourDecision[] = [];
  if (trade.modules.includes("power") && hashpriceUsd !== null && hashpriceUsd > 0) {
    const be = breakEvenLmp(hashpriceUsd, trade.site.phs, trade.site.mw);
    const lmpQuotes = quotes.filter((quote) => quote.kind === "lmp");
    const rows = Array.from({ length: 24 }, (_, hour) => {
      const quote = lmpQuotes.find((item) => item.hour === hour && item.status === "ok");
      const lmp = typeof quote?.value?.lmp_usd_per_mwh === "number" ? quote.value.lmp_usd_per_mwh as number : null;
      return { hour, lmpUsdPerMwh: lmp, quoteId: quote?.id ?? null };
    });
    const verdicts = allocateVerdicts(rows, be, leaseRate);
    hours = rows.map((row, index) => ({
      hour: row.hour,
      hourStartUtc: hourStartUtc(trade.site.operatingDay, row.hour),
      hourStartLocal: `${trade.site.operatingDay}T${String(row.hour).padStart(2, "0")}:00:00`,
      lmpUsdPerMwh: row.lmpUsdPerMwh,
      leaseMarginUsd: row.lmpUsdPerMwh === null || leaseRate === null ? null : round2(leaseRate - row.lmpUsdPerMwh),
      revenueUsd: row.lmpUsdPerMwh === null ? null : round2(revenuePerHour(hashpriceUsd, trade.site.phs)),
      powerCostUsd: row.lmpUsdPerMwh === null ? null : round2(row.lmpUsdPerMwh * trade.site.mw),
      marginUsd: row.lmpUsdPerMwh === null ? null : round2(marginForHour(row.lmpUsdPerMwh, hashpriceUsd, trade.site.phs, trade.site.mw)),
      breakEvenLmp: round2(be),
      verdict: verdicts[index],
      quoteId: row.quoteId,
    }));
  }

  const tradeCard = buildTradeCard(trade, quotes, plan.specs);
  const priced = hours.filter((hour) => hour.lmpUsdPerMwh !== null).length;
  const failed = quotes.some((quote) => quote.status === "failed" || quote.status === "unknown");

  const run: DeskRun = {
    id: randomUUID(),
    clientRunId,
    createdAt,
    site: trade.site,
    hashpriceUsdPerPhDay: hashpriceUsd === null ? null : round2(hashpriceUsd),
    leaseUsdPerMwHour: leaseRate,
    leaseSource,
    hours,
    savingsUsd: hours.length ? round2(savingsUsd(hours, trade.site.mw, trade.site.restartCostUsd)) : 0,
    annualisedUsd: 0,
    costUsd: round2(quotes.reduce((sum, quote) => sum + quote.costUsd, 0)),
    budgetUsd: trade.budgetUsd,
    status: failed ? "partial" : tradeCard.escalation === "REJECT" ? "partial" : "complete",
    quotes,
    notes,
    replay: false,
    tradeInput: trade,
    tradeCard,
  };
  if (priced > 0 && priced < 24) notes.push(`${24 - priced} power hours were not quoted.`);
  onEvent?.({ type: "done", run });
  return run;
}
