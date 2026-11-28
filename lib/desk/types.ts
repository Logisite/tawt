import type { PlannedCall, Quote, Run, SiteConfig } from "@/lib/engine/types";

export type ModuleKey = "route" | "weather" | "counterparty" | "price" | "power";

export type TradeInput = {
  commodity: string;
  route: string;
  origin: string;
  destination: string;
  port: string;
  vessel: string;
  shipment: string;
  carrier: string;
  counterparty: string;
  jurisdiction: string;
  market: string;
  volume: number;
  unit: string;
  entryUsd: number;
  expectedExitUsd: number;
  freightUsdPerUnit: number;
  feesUsd: number;
  notionalUsd: number;
  threshold: number;
  modules: ModuleKey[];
  budgetUsd: number;
  site: SiteConfig;
  invoiceId: string;
  ledgerId: string;
  poNumber: string;
  contractId: string;
};

export type ModuleFinding = {
  module: ModuleKey;
  intent: string;
  label: string;
  status: "ok" | "failed" | "skipped" | "unknown";
  value: Record<string, unknown> | null;
  note: string | null;
  quoteId: string;
};

export type TradeCard = {
  composite: number;
  expectedPnlUsd: number;
  intelligenceSpendUsd: number;
  pnlPerIntelligenceDollar: number;
  escalation: "ESCALATE" | "REVIEW" | "REJECT";
  completeness: number;
  findings: ModuleFinding[];
  requiredCount: number;
  answeredCount: number;
};

export type DeskRun = Run & {
  tradeInput?: TradeInput;
  tradeCard?: TradeCard;
};

export type ModuleCallSpec = {
  id: string;
  intent: string;
  params: Record<string, unknown>;
  capUsd: number;
  label: string;
  requiredFields: string[];
};

export type ModuleDefinition = {
  key: ModuleKey;
  title: string;
  description: string;
  calls: (input: TradeInput) => ModuleCallSpec[];
};

export type DeskPlan = {
  calls: PlannedCall[];
  refused: boolean;
  minimumUsd: number;
  estimatedUsd: number;
  maxCapUsd: number;
  note: string | null;
  specs: Map<string, ModuleCallSpec>;
};

export type DeskEvent =
  | { type: "plan"; calls: PlannedCall[]; budgetUsd: number }
  | { type: "quote"; quote: Quote; spent: number }
  | { type: "done"; run: DeskRun }
  | { type: "error"; message: string };
