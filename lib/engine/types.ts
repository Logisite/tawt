export type Zone = "NP15" | "SP15" | "ZP26";

export type SiteConfig = {
  name: string;
  mw: number;
  phs: number;
  zone: Zone;
  market: "CAISO";
  city: string;
  budgetUsd: number;
  restartCostUsd: number;
  operatingDay: string; // YYYY-MM-DD in America/Los_Angeles
};

export type Payment = {
  miner: string;
  intent: string;
  amountUusdc: string;
  receiptHash: string;
};

export type QuoteStatus = "ok" | "failed" | "skipped" | "unknown";
export type QuoteKind = "hashprice" | "weather" | "news" | "lease" | "lmp" | "fx" | "module";

export type Quote = {
  id: string;
  kind: QuoteKind;
  intent: string;
  params: Record<string, unknown>;
  hour: number | null;
  status: QuoteStatus;
  value: Record<string, unknown> | null;
  raw: Record<string, unknown> | null;
  minerId: string | null;
  costUsd: number;
  durationMs: number | null;
  signalHash: string | null;
  payments: Payment[];
  delivery: string | null;
  error: string | null;
};

export type Verdict = "HASH" | "LEASE" | "CURTAIL" | "THIN" | "NO QUOTE";

export type HourDecision = {
  hour: number;
  hourStartUtc: string;
  hourStartLocal: string;
  lmpUsdPerMwh: number | null;
  leaseMarginUsd: number | null;
  revenueUsd: number | null;
  powerCostUsd: number | null;
  marginUsd: number | null;
  breakEvenLmp: number;
  verdict: Verdict;
  quoteId: string | null;
};

export type RunStatus = "complete" | "partial" | "refused" | "failed";

export type Run = {
  id: string;
  clientRunId: string;
  createdAt: string;
  site: SiteConfig;
  hashpriceUsdPerPhDay: number | null;
  leaseUsdPerMwHour: number | null;
  leaseSource: string | null;
  hours: HourDecision[];
  savingsUsd: number;
  annualisedUsd: number;
  costUsd: number;
  budgetUsd: number;
  status: RunStatus;
  quotes: Quote[];
  notes: string[];
  replay: boolean;
};

export type PlannedCall = {
  id: string;
  kind: QuoteKind;
  intent: string;
  params: Record<string, unknown>;
  hour: number | null;
  capUsd: number;
};

export type RunEvent =
  | { type: "plan"; calls: PlannedCall[]; budgetUsd: number }
  | { type: "quote"; quote: Quote; spent: number }
  | { type: "done"; run: Run }
  | { type: "error"; message: string };
