import { z } from "zod";
import type { SiteConfig } from "./types";

export const siteSchema = z.object({
  name: z.string().min(1).max(80),
  mw: z.number().min(0.1).max(100),
  phs: z.number().min(1).max(2000),
  zone: z.enum(["NP15", "SP15", "ZP26"]),
  market: z.literal("CAISO"),
  city: z.string().min(1).max(120),
  budgetUsd: z.number().min(0.05).max(0.5),
  restartCostUsd: z.number().min(0).max(10000),
  operatingDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export function pacificDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function nextPacificDate(now: Date = new Date()): string {
  const today = pacificDate(now);
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export const DEFAULT_SITE: SiteConfig = {
  name: "Fresno",
  mw: 20,
  phs: 800,
  zone: "NP15",
  market: "CAISO",
  city: "Fresno, CA",
  budgetUsd: 0.3,
  restartCostUsd: 0,
  operatingDay: nextPacificDate(),
};
