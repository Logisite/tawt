import { describe, expect, it } from "vitest";
import { parseReply } from "../telegraph/parse";
import { MODULES } from "./modules";

// Synthetic unit shapes, clearly not Telegraph results. They only prove that
// each declared schema is parsed without a crash and keeps its typed fields.
const VALUES: Record<string, Record<string, unknown>> = {
  "LIVE_PORT_CONGESTION_GENERAL": { port: "Shanghai", wait_hours: 36, congestion_level: "high" },
  "VESSEL_TELEMETRY_VERIFY_GENERAL": { vessel: "Pacific Meridian", speed_knots: 12, latitude: 31.2, longitude: 121.5 },
  "SHIPMENT_DELAY_RISK_GENERAL": { risk_level: "low", delay_probability: 0.12 },
  "ROUTE_ETA_GENERAL": { duration: "32 hours" },
  "DELIVERY_WINDOW_VERIFY_GENERAL": { carrier: "Maersk", route: "Shanghai to Rotterdam", transit_days_min: 28, transit_days_max: 35 },
  "STORM_ALERT_GENERAL": { location: "Rotterdam", risk_level: "low", risk_score: 12, peak_gust_kmh: 30 },
  "SATELLITE_IMAGERY_ANALYSIS_GENERAL": { location: "Shanghai", capture_date: "2026-11-27", findings: ["operational"] },
  "AIR_QUALITY_INDEX_GENERAL": { answer: "AQI 42" },
  "CORPORATE_REGISTRY_LOOKUP_GENERAL": { legal_name: "Meridian Metals BV", registration_id: "123", active: true },
  "SANCTIONS_SCREENING_MATCH_GENERAL": { name: "Meridian Metals BV", matched: false },
  "CREDIT_SCORE_VERIFY_GENERAL": { answer: "score 72" },
  "ASSET_RESERVE_ATTESTATION_GENERAL": { asset: "copper", attested_reserve: 1200 },
  "INVOICE_LEDGER_RECONCILE_GENERAL": { invoice: "INV-1", ledger: "LEDGER-1", reconciled: true },
  "PURCHASE_ORDER_VERIFY_GENERAL": { po_number: "PO-1", vendor: "Meridian", verified: true },
  "CONTRACT_OBLIGATION_AUDIT_GENERAL": { contract: "C-1", verdict: "clear" },
  "LIVE_SHELF_PRICE_GENERAL": { product: "copper", store: "LME", price: 9250, currency: "USD" },
  "FINANCIAL_DATA_GENERAL": { asset: "copper", market_cap_usd: 100, volume_24h_usd: 20 },
  "GAS_PRICE_GENERAL": { chain: "ethereum", gas_price_gwei: 4 },
  "FX_NOW_EUR": { currency: "USD", rate: 0.92 },
  "MACRO_ECONOMIC_INDICATOR_GENERAL": { indicator: "interest_rate", country: "US", rate_pct: 4.5 },
  "CRYPTO_PRICE_USD": { price_usd: 60000 },
};

function reply(intent: string, value: Record<string, unknown>) {
  return {
    result: {
      intent,
      result_shape: "intent",
      result: value,
      field_status: Object.fromEntries(Object.keys(value).map((key) => [key, "ok"])),
      cost_usd: 0.01,
      signal_hash: `0x${"a".repeat(64)}`,
      payments: [{ miner: "test", intent, amount_uusdc: 10000, receipt_hash: `0x${"b".repeat(64)}` }],
    },
  };
}

describe("module contract parsing", () => {
  const intents = Object.values(MODULES)
    .flatMap((module) => module.calls({
      commodity: "copper", route: "Shanghai to Rotterdam", origin: "Shanghai", destination: "Rotterdam",
      port: "Shanghai", vessel: "Pacific Meridian", shipment: "SHIP-1", carrier: "Maersk",
      counterparty: "Meridian Metals BV", jurisdiction: "NL", market: "LME", volume: 1000, unit: "tonnes",
      entryUsd: 1, expectedExitUsd: 2, freightUsdPerUnit: 1, feesUsd: 1, notionalUsd: 1000, threshold: 50,
      modules: [], budgetUsd: 0.5, invoiceId: "I", ledgerId: "L", poNumber: "P", contractId: "C",
      site: { name: "Fresno", mw: 20, phs: 800, zone: "NP15", market: "CAISO", city: "Fresno, CA", budgetUsd: 0.5, restartCostUsd: 0, operatingDay: "2026-11-27" },
    }))
    .map((call) => call.intent)
    .concat(["CRYPTO_PRICE_USD"]);

  for (const intent of [...new Set(intents)]) {
    it(`parses ${intent}`, () => {
      const value = VALUES[intent] ?? { answer: "untyped answer" };
      const parsed = parseReply(reply(intent, value), "module");
      expect(parsed.status).toBe("ok");
      expect(parsed.value).not.toBeNull();
    });
  }

  it("keeps raw findings for a schema-less answer", () => {
    const raw = {
      result: {
        result_shape: "intent",
        result: {},
        findings: { items: [{ name: "answer", value: "credit signal 72" }] },
        cost_usd: 0.01,
        signal_hash: `0x${"c".repeat(64)}`,
      },
    };
    const parsed = parseReply(raw, "module");
    expect(parsed.status).toBe("ok");
    expect(parsed.value?.answer).toBe("credit signal 72");
  });
});
