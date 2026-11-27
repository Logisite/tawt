import { fromZonedTime } from "date-fns-tz";
import type { PlannedCall, SiteConfig } from "./types";

export const MIN_BUDGET = 0.05;

export function operatingDayStartUtc(day: string): Date {
  return fromZonedTime(`${day}T00:00:00`, "America/Los_Angeles");
}

export function hourStartUtc(day: string, hour: number): string {
  const start = operatingDayStartUtc(day);
  return new Date(start.getTime() + hour * 3600_000).toISOString().replace(".000Z", "Z");
}

function hourStartLocal(day: string, hour: number): string {
  return `${day}T${String(hour).padStart(2, "0")}:00:00`;
}

function priorityHours(): number[] {
  const peak = [17, 18, 19, 20, 21, 22];
  const neighbours = [16, 23];
  const rest = Array.from({ length: 24 }, (_, i) => i).filter(
    (h) => !peak.includes(h) && !neighbours.includes(h),
  );
  return [...peak, ...neighbours, ...rest];
}

export type PurchasePlan = {
  calls: PlannedCall[];
  refused: boolean;
  minimumUsd: number;
  estimatedUsd: number;
  maxCapUsd: number;
  note: string | null;
};

export function planPurchases(
  site: SiteConfig,
  blockHeight: number,
  fxNeeded: boolean,
): PurchasePlan {
  const fixed: PlannedCall[] = [
    {
      id: "hashprice",
      kind: "hashprice",
      intent: "MINING_HASHPRICE_VERIFY_GENERAL",
      params: { block_height: blockHeight },
      hour: null,
      capUsd: 0.02,
    },
    {
      id: "lease",
      kind: "lease" as const,
      intent: "WEB_SEARCH_GENERAL",
      params: {
        query:
          "AI GPU compute lease rate comparable USD per MW-hour for a colocated data center, 2026, bitcoin mining alternative",
      },
      hour: null,
      capUsd: 0.01,
    },
    {
      id: "weather",
      kind: "weather",
      intent: "WEATHER_FORECAST_GENERAL",
      params: { location: site.city, window_hours: 24 },
      hour: null,
      capUsd: 0.01,
    },
    {
      id: "news",
      kind: "news",
      intent: "NEWS_SEARCH_GENERAL",
      params: { query: `CAISO ${site.zone} power price curtailment` },
      hour: null,
      capUsd: 0.01,
    },
  ];

  const fx: PlannedCall[] = fxNeeded
    ? [
        {
          id: "fx",
          kind: "fx",
          intent: "CRYPTO_PRICE_USD",
          params: { symbol: "BTC" },
          hour: null,
          capUsd: 0.01,
        },
      ]
    : [];

  if (site.budgetUsd < MIN_BUDGET) {
    return {
      calls: [],
      refused: true,
      minimumUsd: MIN_BUDGET,
      estimatedUsd: 0,
      maxCapUsd: 0,
      note: `This run needs at least $${MIN_BUDGET.toFixed(2)}. Nothing was spent.`,
    };
  }

  // Plan with the observed $0.01 call price; the $0.02 caps remain in the
  // runtime guard in case Anjoman uses a fallback miner.
  const fixedEstimate = (fixed.length + fx.length) * 0.01;
  const available = site.budgetUsd - fixedEstimate;
  const hourlyCount = Math.max(0, Math.min(24, Math.floor(available / 0.01)));
  const chosenHours = priorityHours().slice(0, hourlyCount);

  const lmp: PlannedCall[] = chosenHours.map((h) => ({
    id: `lmp-${h}`,
    kind: "lmp" as const,
    intent: "GRID_POWER_PRICE_GENERAL",
    params: { node_or_zone: site.zone, interval_start: hourStartUtc(site.operatingDay, h) },
    hour: h,
    capUsd: 0.01,
  }));

  // Keep hour list ascending for the grid, but execute in the priority order chosen above.
  lmp.sort((a, b) => (a.hour ?? 0) - (b.hour ?? 0));

  const calls = [...fixed, ...fx, ...lmp];
  const estimatedUsd = calls.length * 0.01;
  const maxCapUsd = calls.reduce((sum, c) => sum + c.capUsd, 0);
  const unbought = 24 - lmp.length;
  return {
    calls,
    refused: false,
    minimumUsd: MIN_BUDGET,
    estimatedUsd,
    maxCapUsd,
    note: unbought > 0 ? `${unbought} hours will be NO QUOTE because the budget cannot cover them.` : null,
  };
}

export { hourStartLocal };
