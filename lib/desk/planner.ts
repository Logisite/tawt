import { MIN_BUDGET, hourStartUtc } from "../engine/planner";
import { MODULES } from "./modules";
import type { PlannedCall } from "../engine/types";
import type { DeskPlan, ModuleCallSpec, TradeInput } from "./types";

const CORE_FIXED: Array<{ id: string; kind: "hashprice" | "lease" | "weather" | "news"; intent: string; capUsd: number; label: string; requiredFields: string[] }> = [
  { id: "hashprice", kind: "hashprice", intent: "MINING_HASHPRICE_VERIFY_GENERAL", capUsd: 0.02, label: "Hashprice", requiredFields: ["hashprice_sats_per_ph_day"] },
  { id: "lease", kind: "lease", intent: "WEB_SEARCH_GENERAL", capUsd: 0.01, label: "AI lease comparable", requiredFields: [] },
  { id: "weather", kind: "weather", intent: "WEATHER_FORECAST_GENERAL", capUsd: 0.01, label: "Site weather", requiredFields: ["temp_max_c"] },
  { id: "news", kind: "news", intent: "NEWS_SEARCH_GENERAL", capUsd: 0.01, label: "Grid news", requiredFields: ["brief"] },
];

export function planDeskRun(trade: TradeInput, blockHeight: number): DeskPlan {
  const specs = new Map<string, ModuleCallSpec>();
  const calls: PlannedCall[] = [];
  const extraModules = trade.modules.some((key) => key !== "power");

  if (trade.budgetUsd < MIN_BUDGET) {
    return {
      calls: [], refused: true, minimumUsd: MIN_BUDGET, estimatedUsd: 0, maxCapUsd: 0, specs,
      note: `This desk run needs at least $${MIN_BUDGET.toFixed(2)}. Nothing was spent.`,
    };
  }

  if (trade.modules.includes("power")) {
    const fixed = CORE_FIXED.map((item) => ({
      id: item.id,
      kind: item.kind,
      intent: item.intent,
      params: item.id === "hashprice" ? { block_height: blockHeight }
        : item.id === "lease" ? { query: "AI GPU compute lease rate comparable USD per MW-hour for a colocated data center, 2026, bitcoin mining alternative" }
        : item.id === "weather" ? { location: trade.site.city, window_hours: 24 }
        : { query: `CAISO ${trade.site.zone} power price curtailment` },
      hour: null,
      capUsd: item.capUsd,
    }));
    calls.push(...fixed);
    for (const item of fixed) {
      const spec = CORE_FIXED.find((x) => x.id === item.id)!;
      specs.set(item.id, { id: item.id, intent: item.intent, params: item.params, capUsd: item.capUsd, label: spec.label, requiredFields: spec.requiredFields });
    }
  }

  const primaryLimits: Record<string, number> = { route: 1, weather: 1, counterparty: 2, price: 2 };
  for (const key of trade.modules) {
    if (key === "power") continue;
    for (const spec of MODULES[key].calls(trade).slice(0, primaryLimits[key] ?? 99)) {
      calls.push({
        id: spec.id,
        kind: "module",
        intent: spec.intent,
        params: spec.params,
        hour: null,
        capUsd: spec.capUsd,
      });
      specs.set(spec.id, spec);
    }
  }

  if (trade.modules.includes("power")) {
    const hours = extraModules ? priorityHours().slice(0, 4) : priorityHours();
    for (const hour of hours) {
      calls.push({
        id: `lmp-${hour}`,
        kind: "lmp",
        intent: "GRID_POWER_PRICE_GENERAL",
        params: { node_or_zone: trade.site.zone, interval_start: hourStartUtc(trade.site.operatingDay, hour) },
        hour,
        capUsd: 0.01,
      });
    }
  }

  let maxCapUsd = calls.reduce((sum, call) => sum + call.capUsd, 0);
  const droppable = (call: PlannedCall) =>
    call.kind === "module" || call.kind === "lmp" || ["news", "weather", "lease"].includes(call.id);
  while (maxCapUsd > trade.budgetUsd + 1e-9) {
    const candidate = [...calls].reverse().find(droppable);
    if (!candidate) break;
    calls.splice(calls.indexOf(candidate), 1);
    specs.delete(candidate.id);
    maxCapUsd = calls.reduce((sum, call) => sum + call.capUsd, 0);
  }

  const estimatedUsd = calls.length * 0.01;
  return {
    calls,
    refused: false,
    minimumUsd: MIN_BUDGET,
    estimatedUsd,
    maxCapUsd,
    specs,
    note: extraModules ? "With other modules selected, 4 power hours are quoted and 20 are NO QUOTE to stay inside the run deadline." : null,
  };
}

function priorityHours(): number[] {
  const peak = [17, 18, 19, 20, 21, 22];
  const neighbours = [16, 23];
  const rest = Array.from({ length: 24 }, (_, i) => i).filter((h) => !peak.includes(h) && !neighbours.includes(h));
  return [...peak, ...neighbours, ...rest];
}
