import type { ModuleCallSpec, ModuleFinding, ModuleKey, TradeCard, TradeInput } from "./types";
import type { Quote } from "../engine/types";

function moduleFor(id: string, kind: Quote["kind"]): ModuleKey {
  if (id.startsWith("route-")) return "route";
  if (id.startsWith("weather-")) return "weather";
  if (id.startsWith("cp-")) return "counterparty";
  if (id.startsWith("price-")) return "price";
  if (kind === "module") return "price";
  return "power";
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, n));
}

function signalFor(finding: ModuleFinding, trade: TradeInput): number | null {
  const v = finding.value ?? {};
  switch (finding.intent) {
    case "LIVE_PORT_CONGESTION_GENERAL": {
      const hours = num(v.wait_hours);
      return hours === null ? null : clamp(100 - hours * 1.5);
    }
    case "SHIPMENT_DELAY_RISK_GENERAL": {
      const p = num(v.delay_probability);
      return p === null ? null : clamp(100 - p * 100);
    }
    case "ROUTE_ETA_GENERAL": {
      const d = num(v.duration);
      return d === null ? null : clamp(100 - d * 2);
    }
    case "STORM_ALERT_GENERAL": {
      const r = num(v.risk_score);
      return r === null ? null : clamp(100 - r);
    }
    case "SANCTIONS_SCREENING_MATCH_GENERAL":
      return v.matched === true ? 0 : v.matched === false ? 100 : null;
    case "CORPORATE_REGISTRY_LOOKUP_GENERAL":
      return v.active === true ? 100 : v.active === false ? 0 : null;
    case "ASSET_RESERVE_ATTESTATION_GENERAL": {
      const r = num(v.attested_reserve);
      return r === null ? null : r > 0 ? 100 : 0;
    }
    case "INVOICE_LEDGER_RECONCILE_GENERAL":
      return v.reconciled === true ? 100 : v.reconciled === false ? 0 : null;
    case "PURCHASE_ORDER_VERIFY_GENERAL":
      return v.verified === true ? 100 : v.verified === false ? 0 : null;
    case "CONTRACT_OBLIGATION_AUDIT_GENERAL": {
      const verdict = String(v.verdict ?? "").toLowerCase();
      if (!verdict) return null;
      return verdict.includes("clear") || verdict.includes("ok") || verdict.includes("compliant") ? 100 : 40;
    }
    case "LIVE_SHELF_PRICE_GENERAL": {
      const price = num(v.price);
      if (price === null || price <= 0) return null;
      return clamp(100 - Math.abs(price - trade.expectedExitUsd) / price * 100);
    }
    case "MACRO_ECONOMIC_INDICATOR_GENERAL": {
      const rate = num(v.rate_pct);
      return rate === null ? null : clamp(100 - rate * 5);
    }
    case "GAS_PRICE_GENERAL": {
      const gwei = num(v.gas_price_gwei);
      return gwei === null ? null : clamp(100 - gwei);
    }
    case "CRYPTO_PRICE_USD":
      return 100;
    default:
      return null;
  }
}

export function buildTradeCard(
  trade: TradeInput,
  quotes: Quote[],
  specs: Map<string, ModuleCallSpec>,
): TradeCard {
  const findings: ModuleFinding[] = quotes
    .filter((quote) => specs.has(quote.id))
    .map((quote) => {
      const spec = specs.get(quote.id)!;
      const missing = spec.requiredFields.filter((field) => !quote.value || quote.value[field] === undefined);
      return {
        module: moduleFor(quote.id, quote.kind),
        intent: quote.intent,
        label: spec.label,
        status: quote.status,
        value: quote.value,
        note: missing.length ? `missing ${missing.join(", ")}` : quote.error,
        quoteId: quote.id,
      };
    });

  const answered = findings.filter((finding) => finding.status === "ok").length;
  const required = findings.filter((finding) => specs.get(finding.quoteId)?.requiredFields.length).length;
  const completeness = findings.length === 0 ? 0 : Math.round((answered / findings.length) * 100);

  const signals = findings.map((finding) => signalFor(finding, trade)).filter((value): value is number => value !== null);
  const composite = signals.length
    ? Math.round(signals.reduce((sum, value) => sum + value, 0) / signals.length)
    : 0;

  const gross = (trade.expectedExitUsd - trade.entryUsd - trade.freightUsdPerUnit) * trade.volume - trade.feesUsd;
  const riskPenalty = ((100 - composite) / 100) * 0.25;
  const macroFinding = findings.find((finding) => finding.intent === "MACRO_ECONOMIC_INDICATOR_GENERAL");
  const rate = macroFinding ? num(macroFinding.value?.rate_pct) ?? 0 : 0;
  const financeCost = (trade.notionalUsd * rate / 100) * (30 / 365);
  const expectedPnlUsd = Math.round((gross * (1 - riskPenalty) - financeCost) * 100) / 100;
  const intelligenceSpendUsd = Math.round(quotes.reduce((sum, quote) => sum + quote.costUsd, 0) * 100) / 100;
  const pnlPerIntelligenceDollar = Math.round((expectedPnlUsd / Math.max(intelligenceSpendUsd, 0.000001)) * 100) / 100;

  const failedClearance = findings.some(
    (finding) =>
      finding.module === "counterparty" &&
      finding.status !== "ok" &&
      ["cp-sanctions", "cp-registry", "cp-invoice", "cp-po"].includes(finding.quoteId),
  );
  const escalation = failedClearance || (required > 0 && answered < required / 2)
    ? "REJECT"
    : composite >= trade.threshold
      ? "ESCALATE"
      : "REVIEW";

  return {
    composite,
    expectedPnlUsd,
    intelligenceSpendUsd,
    pnlPerIntelligenceDollar,
    escalation,
    completeness,
    findings,
    requiredCount: required,
    answeredCount: answered,
  };
}
