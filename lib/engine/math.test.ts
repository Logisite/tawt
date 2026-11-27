import { describe, expect, it } from "vitest";
import { allocateVerdicts, breakEvenLmp, savingsUsd } from "./math";
import { deriveLeaseRate } from "./lease";
import { planPurchases } from "./planner";
import type { HourDecision, SiteConfig } from "./types";

// Unit-test scalar: the computed 26 Nov hashprice, not a Telegraph result.
const HASH_PRICE = 27.36;
const PHS = 800;
const MW = 20;

// Verbatim NP15 day-ahead curve read directly from zk-caisodamplus for 27 Nov 2026.
const CURVE = [
  43.43032, 42.35228, 42.45239, 42.29, 42.43925, 42.94918, 45.01083, 46.85113,
  44.57466, 43.93552, 40.92992, 41.16964, 39.85, 41.31835, 41.78385, 44.82466,
  47.58155, 49.50894, 47.47441, 47.05732, 46.24359, 46.20179, 46.27413, 45.5029,
];

describe("decision math against the real curve", () => {
  it("computes the $45.60 break-even", () => {
    expect(breakEvenLmp(HASH_PRICE, PHS, MW)).toBeCloseTo(45.6, 2);
  });

  it("curtails the sustained evening block and leaves the isolated spike thin", () => {
    const be = breakEvenLmp(HASH_PRICE, PHS, MW);
    const verdicts = allocateVerdicts(CURVE.map((lmpUsdPerMwh, hour) => ({ hour, lmpUsdPerMwh })), be, null);
    expect(verdicts.map((v, h) => (v === "CURTAIL" ? h : -1)).filter((h) => h >= 0))
      .toEqual([16, 17, 18, 19, 20, 21, 22]);
    expect(verdicts[7]).toBe("THIN");
    expect(verdicts.filter((v) => v === "HASH")).toHaveLength(16);
  });

  it("marks missing hours NO QUOTE and never curtails them", () => {
    const rows: Array<{ hour: number; lmpUsdPerMwh: number | null }> = CURVE.map((lmpUsdPerMwh, hour) => ({ hour, lmpUsdPerMwh }));
    rows[10].lmpUsdPerMwh = null;
    const verdicts = allocateVerdicts(rows, 45.6, null);
    expect(verdicts[10]).toBe("NO QUOTE");
  });

  it("saves about $223 over the seven curtail hours", () => {
    const be = breakEvenLmp(HASH_PRICE, PHS, MW);
    const verdicts = allocateVerdicts(CURVE.map((lmpUsdPerMwh, hour) => ({ hour, lmpUsdPerMwh })), be, null);
    const hours: HourDecision[] = CURVE.map((lmpUsdPerMwh, hour) => ({
      hour,
      hourStartUtc: "2026-11-27T00:00:00Z",
      hourStartLocal: "2026-11-27T00:00:00",
      lmpUsdPerMwh,
      revenueUsd: null,
      powerCostUsd: null,
      marginUsd: null,
      leaseMarginUsd: null,
      breakEvenLmp: be,
      verdict: verdicts[hour],
      quoteId: null,
    }));
    expect(savingsUsd(hours, MW, 0)).toBeCloseTo(222.83, 1);
  });
});

const site: SiteConfig = {
  name: "Fresno",
  mw: 20,
  phs: 800,
  zone: "NP15",
  market: "CAISO",
  city: "Fresno, CA",
  budgetUsd: 0.3,
  restartCostUsd: 0,
  operatingDay: "2026-11-27",
};

describe("budget planner", () => {
  it("refuses below $0.05 without a call list", () => {
    const plan = planPurchases({ ...site, budgetUsd: 0.03 }, 977712, false);
    expect(plan.refused).toBe(true);
    expect(plan.calls).toHaveLength(0);
  });

  it("plans 4 fixed checks plus 24 hours at $0.30", () => {
    const plan = planPurchases(site, 977712, false);
    expect(plan.calls).toHaveLength(28);
    expect(plan.calls.filter((c) => c.kind === "lmp")).toHaveLength(24);
    expect(plan.estimatedUsd).toBeCloseTo(0.28, 2);
  });

  it("drops hours by priority on a small budget", () => {
    const plan = planPurchases({ ...site, budgetUsd: 0.05 }, 977712, false);
    expect(plan.calls.filter((c) => c.kind === "lmp")).toHaveLength(1);
    expect(plan.note).toContain("NO QUOTE");
  });

  it("sends no budget or deadline fields to Telegraph", () => {
    const plan = planPurchases(site, 977712, false);
    for (const call of plan.calls) {
      expect(Object.keys(call.params).sort()).toEqual(
        call.kind === "lmp" ? ["interval_start", "node_or_zone"] : call.kind === "hashprice" ? ["block_height"] : call.kind === "weather" ? ["location", "window_hours"] : ["query"],
      );
    }
  });
});

describe("allocation against an AI lease comparable", () => {
  it("leases when the bought rate beats the hash break-even", () => {
    const rows = [60, 90, 200, 210].map((lmpUsdPerMwh, hour) => ({ hour, lmpUsdPerMwh }));
    expect(allocateVerdicts(rows, 45, 139.5)).toEqual(["LEASE", "LEASE", "CURTAIL", "CURTAIL"]);
  });

  it("falls back to hash or curtail when no comparable was bought", () => {
    const rows = [30, 90, 95].map((lmpUsdPerMwh, hour) => ({ hour, lmpUsdPerMwh }));
    expect(allocateVerdicts(rows, 45, null)).toEqual(["HASH", "CURTAIL", "CURTAIL"]);
  });

  it("derives $/MW-hour from a published deal in a receipted answer", () => {
    // Unit-test scalar shaped like the real WebSearch finding, not a Telegraph result.
    const reply = { result: { findings: { items: [{ name: "answer", value: "Cipher Mining's approx $5.5 billion 15-year lease to provide 300 MW to AWS" }] } } };
    const derived = deriveLeaseRate(reply);
    expect(derived.rate).toBeCloseTo(139.52, 1);
    expect(derived.source).toContain("$5.5B");
  });
});
