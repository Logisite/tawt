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

export function assignVerdicts(
  rows: Array<{ hour: number; lmpUsdPerMwh: number | null }>,
  be: number,
): Verdict[] {
  const verdicts: Verdict[] = rows.map((row) =>
    row.lmpUsdPerMwh === null ? "NO QUOTE" : "RUN",
  );
  let streak = 0;
  for (let i = 0; i < rows.length; i += 1) {
    const lmp = rows[i].lmpUsdPerMwh;
    if (lmp === null) {
      streak = 0;
      continue;
    }
    if (lmp > be) {
      streak += 1;
      verdicts[i] = streak >= 2 ? "CURTAIL" : "THIN";
      if (streak === 2 && i > 0) verdicts[i - 1] = "CURTAIL";
    } else {
      streak = 0;
    }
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
  const gross = curtail.reduce(
    (sum, h) => sum + ((h.lmpUsdPerMwh as number) - h.breakEvenLmp) * mw,
    0,
  );
  return gross - events * restartCostUsd;
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
