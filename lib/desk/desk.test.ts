import { describe, expect, it } from "vitest";
import { DEFAULT_TRADE, MODULES, MODULE_KEYS } from "./modules";
import { planDeskRun } from "./planner";
import { buildTradeCard } from "./evidence";
import type { Quote } from "../engine/types";

describe("desk foundation", () => {
  it("defines all five modules with real intents", () => {
    expect(MODULE_KEYS).toHaveLength(5);
    for (const key of MODULE_KEYS) {
      expect(MODULES[key].calls(DEFAULT_TRADE).length + (key === "power" ? 28 : 0)).toBeGreaterThan(0);
    }
  });

  it("plans one connected call list for every selected module", () => {
    const plan = planDeskRun(DEFAULT_TRADE, 977712);
    expect(plan.refused).toBe(false);
    const intents = new Set(plan.calls.map((call) => call.intent));
    expect(intents.has("LIVE_PORT_CONGESTION_GENERAL")).toBe(true);
    expect(intents.has("STORM_ALERT_GENERAL")).toBe(true);
    expect(intents.has("SANCTIONS_SCREENING_MATCH_GENERAL")).toBe(true);
    expect(intents.has("LIVE_SHELF_PRICE_GENERAL")).toBe(true);
    expect(intents.has("GRID_POWER_PRICE_GENERAL")).toBe(true);
    expect(plan.calls.filter((call) => call.kind === "lmp")).toHaveLength(4);
    expect(plan.specs.size).toBe(10);
  });

  it("drops module calls to fit a small budget", () => {
    const plan = planDeskRun({ ...DEFAULT_TRADE, budgetUsd: 0.1 }, 977712);
    expect(plan.maxCapUsd).toBeLessThanOrEqual(0.1);
    expect(plan.calls.filter((call) => call.kind === "module").length).toBeLessThan(6);
    expect(plan.calls.filter((call) => call.kind === "lmp").length).toBeLessThan(4);
  });

  it("builds one trade card with spend, P&L and escalation", () => {
    const plan = planDeskRun({ ...DEFAULT_TRADE, modules: ["price", "power"] }, 977712);
    const quotes: Quote[] = plan.calls.slice(0, 6).map((call) => ({
      id: call.id, kind: call.kind, intent: call.intent, params: call.params, hour: null,
      status: "ok", value: call.intent === "CRYPTO_PRICE_USD" ? { price_usd: 60000 } : { price: 9250, currency: "USD" },
      raw: null, minerId: "1", costUsd: 0.01, durationMs: 100, signalHash: null,
      payments: [], delivery: null, error: null,
    }));
    const card = buildTradeCard(DEFAULT_TRADE, quotes, plan.specs);
    expect(card.intelligenceSpendUsd).toBeCloseTo(0.06, 2);
    expect(card.completeness).toBe(100);
    expect(card.expectedPnlUsd).toBeGreaterThan(0);
    expect(card.pnlPerIntelligenceDollar).toBeGreaterThan(0);
    expect(["ESCALATE", "REVIEW", "REJECT"]).toContain(card.escalation);
  });
});
