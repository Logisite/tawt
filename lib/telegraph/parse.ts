import type { Payment, QuoteKind } from "../engine/types";

export type ParsedReply = {
  value: Record<string, unknown> | null;
  payments: Payment[];
  signalHash: string | null;
  costUsd: number;
  durationMs: number | null;
  minerId: string | null;
  delivery: string | null;
  status: "ok" | "failed";
  error: string | null;
};

const REQUIRED: Record<QuoteKind, string[]> = {
  hashprice: ["hashprice_sats_per_ph_day", "hashprice_usd_per_ph_day"],
  weather: ["temp_max_c", "condition"],
  news: ["answer", "brief"],
  module: [],
  lease: [],
  lmp: ["lmp_usd_per_mwh", "market", "currency", "interval_start"],
  fx: ["price_usd"],
};

function toPayments(raw: any): Payment[] {
  const rows: any[] = Array.isArray(raw?.result?.payments)
    ? raw.result.payments
    : raw?.receipt
      ? [raw.receipt]
      : [];
  return rows
    .filter((p) => p && typeof p === "object")
    .map((p) => ({
      miner: String(p.miner ?? ""),
      intent: String(p.intent ?? ""),
      amountUusdc: String(p.amount_uusdc ?? "0"),
      receiptHash: String(p.receipt_hash ?? ""),
    }));
}

function costOf(raw: any, payments: Payment[]): number {
  const explicit = raw?.result?.cost_usd_total ?? raw?.result?.cost_usd;
  if (typeof explicit === "number" && Number.isFinite(explicit)) return explicit;
  return payments.reduce((sum, p) => sum + Number(p.amountUusdc) / 1_000_000, 0);
}

export function parseReply(raw: any, kind: QuoteKind): ParsedReply {
  const result = raw?.result;
  const payments = toPayments(raw);
  const base: ParsedReply = {
    value: null,
    payments,
    signalHash: typeof result?.signal_hash === "string" ? result.signal_hash : null,
    costUsd: costOf(raw, payments),
    durationMs: typeof result?.duration_ms === "number" ? result.duration_ms : null,
    minerId: result?.miner_id != null ? String(result.miner_id) : null,
    delivery: typeof result?.delivery === "string" ? result.delivery : null,
    status: "ok",
    error: null,
  };

  if (!result || typeof result !== "object") {
    return { ...base, status: "failed", error: "no result object in reply" };
  }
  if (result.result_shape && result.result_shape !== "intent") {
    return { ...base, status: "failed", error: `result_shape is ${result.result_shape}` };
  }
  let fields = result.result;
  if (
    kind === "module" &&
    (!fields || typeof fields !== "object" || Object.keys(fields).length === 0)
  ) {
    const item = (result.findings?.items ?? []).find(
      (entry: any) => entry.name === "answer" || entry.name === "signal",
    );
    fields = item && typeof item.value === "string" ? { answer: item.value } : {};
  }
  if (!fields || typeof fields !== "object") {
    return { ...base, status: "failed", error: "no typed result fields" };
  }

  const missing = REQUIRED[kind].filter(
    (field) =>
      !(field in fields) ||
      (result.field_status && result.field_status[field] && result.field_status[field] !== "ok"),
  );
  const satsOnly =
    kind === "hashprice" &&
    typeof fields.hashprice_sats_per_ph_day === "number" &&
    typeof fields.hashprice_usd_per_ph_day !== "number";
  if (missing.length > 0 && !satsOnly) {
    return { ...base, status: "failed", error: `missing fields: ${missing.join(", ")}` };
  }

  if (kind === "lmp") {
    const price = fields.lmp_usd_per_mwh;
    if (typeof price !== "number" || !Number.isFinite(price) || price < -2000 || price > 20000) {
      return { ...base, status: "failed", error: "lmp_usd_per_mwh is not a valid number" };
    }
    const market = String(fields.market ?? "").toLowerCase();
    if (!market.includes("dam") && !market.includes("day-ahead") && !market.includes("day_ahead")) {
      return { ...base, status: "failed", error: `market is ${market}, not day-ahead` };
    }
    if (fields.currency !== "USD") {
      return { ...base, status: "failed", error: `currency is ${fields.currency}, not USD` };
    }
  }

  if (kind === "fx") {
    const value = fields.price_usd;
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      return { ...base, status: "failed", error: "no usable USD price in reply" };
    }
  }
  if (kind === "hashprice") {
    const usd = fields.hashprice_usd_per_ph_day;
    const sats = fields.hashprice_sats_per_ph_day;
    const usableUsd = typeof usd === "number" && Number.isFinite(usd) && usd > 0;
    const usableSats = typeof sats === "number" && Number.isFinite(sats) && sats > 0;
    if (!usableUsd && !usableSats) {
      return { ...base, status: "failed", error: "no usable hashprice in reply" };
    }
  }

  return { ...base, value: fields as Record<string, unknown> };
}
