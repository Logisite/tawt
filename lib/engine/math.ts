import type { HourDecision, Verdict } from "./types";

export function revenuePerHour(hashpriceUsdPerPhDay: number, phs: number): number {
  return (hashpriceUsdPerPhDay * phs) / 24;
}

export function breakEvenLmp(hashpriceUsdPerPhDay: number, phs: number, mw: number): number {
  return (hashpriceUsdPerPhDay * phs) / (24 * mw);
}

export function marginForHour(
  lmp: number,
  hashpriceUsdPerPhDay: number,
  phs: number,
  mw: number,
): number {
  return revenuePerHour(hashpriceUsdPerPhDay, phs) - lmp * mw;
}

/**
 * Three-way allocation: hash with our machines, lease the same MW to an AI
 * tenant, or curtail. The hash margin per MW equals break-even minus LMP;
 * the lease margin per MW equals the bought lease rate minus LMP.
 */
export function allocateVerdicts(
  rows: Array<{ hour: number; lmpUsdPerMwh: number | null }>,
  hashBe: number,
  leaseRate: number | null,
): Verdict[] {
  const choices: Array<"HASH" | "LEASE" | "CURTAIL" | null> = rows.map((row) => {
    if (row.lmpUsdPerMwh === null) return null;
    const hashMargin = hashBe - row.lmpUsdPerMwh;
    const leaseMargin = leaseRate === null ? -Infinity : leaseRate - row.lmpUsdPerMwh;
    if (leaseMargin > hashMargin && leaseMargin > 0) return "LEASE";
    if (hashMargin > 0) return "HASH";
    return "CURTAIL";
  });

  const verdicts: Verdict[] = choices.map((choice) => (choice === null ? "NO QUOTE" : "HASH"));
  let streak = 0;
  for (let i = 0; i < choices.length; i += 1) {
    const choice = choices[i];
    if (choice === null || choice === "HASH") {
      streak = 0;
      verdicts[i] = choice === null ? "NO QUOTE" : "HASH";
      continue;
    }
    streak = i > 0 && choices[i - 1] === choice ? streak + 1 : 1;
    verdicts[i] = streak >= 2 ? choice : "THIN";
    if (streak === 2 && i > 0) verdicts[i - 1] = choice;
  }
  return verdicts;
}

export function savingsUsd(
  hours: HourDecision[],
  mw: number,
  restartCostUsd: number,
): number {
  const curtail = hours.filter((h) => h.verdict === "CURTAIL" && h.lmpUsdPerMwh !== null);
  let events = 0;
  let previous = false;
  for (const h of hours) {
    const current = h.verdict === "CURTAIL";
    if (current && !previous) events += 1;
    previous = current;
  }
  const curtailGross = curtail.reduce(
    (sum, h) => sum + ((h.lmpUsdPerMwh as number) - h.breakEvenLmp) * mw,
    0,
  );
  const leaseGain = hours
    .filter((h) => h.verdict === "LEASE" && h.lmpUsdPerMwh !== null && h.leaseMarginUsd !== null)
    .reduce(
      (sum, h) =>
        sum + ((h.leaseMarginUsd as number) - (h.breakEvenLmp - (h.lmpUsdPerMwh as number)) * mw),
      0,
    );
  return curtailGross + leaseGain - events * restartCostUsd;
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
