import { ask, askMiner, TelegraphError } from "../telegraph/client";
import { parseReply } from "../telegraph/parse";
import { resolveLmpMiners } from "../telegraph/miners";
import type { PlannedCall, Quote, QuoteStatus } from "./types";

export type ExecOptions = {
  budgetUsd: number;
  initialSpent?: number;
  concurrency?: number;
  deadlineMs?: number;
  onQuote?: (quote: Quote, spent: number) => void;
};

function emptyQuote(call: PlannedCall, status: QuoteStatus, error: string | null, minerId: string | null = null): Quote {
  return {
    id: call.id,
    kind: call.kind,
    intent: call.intent,
    params: call.params,
    hour: call.hour,
    status,
    value: null,
    raw: null,
    minerId,
    costUsd: 0,
    durationMs: null,
    signalHash: null,
    payments: [],
    delivery: null,
    error,
  };
}

export async function executePlan(calls: PlannedCall[], options: ExecOptions): Promise<Quote[]> {
  const deadline = Date.now() + (options.deadlineMs ?? 50_000);
  const quotes: Quote[] = [];
  let spent = options.initialSpent ?? 0;
  let reserved = spent;
  let cursor = 0;
  let halt = false;

  async function attempt(call: PlannedCall, minerId: string | null): Promise<Quote> {
    for (let pass = 0; pass < 3; pass += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 35_000);
      try {
        const raw = minerId
          ? await askMiner(minerId, call.intent, call.params, controller.signal)
          : await ask(call.intent, call.params, controller.signal);
        const parsed = parseReply(raw, call.kind);
        spent += parsed.costUsd;
        return {
          ...emptyQuote(call, parsed.status, parsed.error, parsed.minerId),
          value: parsed.value,
          raw: raw as Record<string, unknown>,
          costUsd: parsed.costUsd,
          durationMs: parsed.durationMs,
          signalHash: parsed.signalHash,
          payments: parsed.payments,
          delivery: parsed.delivery,
        };
      } catch (error) {
        if (error instanceof TelegraphError) {
          if (error.status === 401 || error.status === 402 || error.status === 429) halt = true;
          const message = typeof error.body === "object" && error.body !== null
            ? JSON.stringify(error.body)
            : String(error.body ?? error.message);
          // The facilitator rejection happens before payment, so a retry is safe.
          if (error.status === 400 && message.includes("facilitator") && pass < 2 && !halt) {
            await new Promise((resolve) => setTimeout(resolve, 500 * (pass + 1)));
            continue;
          }
          return emptyQuote(call, "failed", `HTTP ${error.status}: ${message}`, minerId);
        }
        // A transport error means no response and therefore no settlement.
        // Retries are safe here; never retry a call that may have been billed.
        if (pass < 2 && !halt) {
          await new Promise((resolve) => setTimeout(resolve, 300 * (pass + 1)));
          continue;
        }
        const cause = error instanceof Error ? (error as Error & { cause?: { code?: string; message?: string } }).cause : undefined;
        const detail = cause ? `${cause.code ?? "cause"}: ${cause.message ?? ""}` : "";
        return emptyQuote(call, "unknown", `${error instanceof Error ? error.message : String(error)}${detail ? ` (${detail})` : ""}`, minerId);
      } finally {
        clearTimeout(timer);
      }
    }
    return emptyQuote(call, "unknown", "network failure", minerId);
  }

  async function worker(): Promise<void> {
    while (!halt && Date.now() < deadline) {
      const index = cursor++;
      if (index >= calls.length) return;
      const call = calls[index];

      if (reserved + call.capUsd > options.budgetUsd) {
        const skipped = emptyQuote(call, "skipped", "budget would be exceeded");
        quotes.push(skipped);
        options.onQuote?.(skipped, spent);
        continue;
      }
      reserved += call.capUsd;

      if (call.kind === "lmp") {
        let minerIds: string[];
        try {
          minerIds = await resolveLmpMiners(String(call.params.node_or_zone));
        } catch (error) {
          const quote = emptyQuote(call, "failed", `miner registry unavailable: ${error instanceof Error ? error.message : String(error)}`);
          quotes.push(quote);
          options.onQuote?.(quote, spent);
          continue;
        }
        if (minerIds.length === 0) {
          const quote = emptyQuote(call, "failed", `no active CAISO day-ahead miner serves ${call.params.node_or_zone}`);
          quotes.push(quote);
          options.onQuote?.(quote, spent);
          continue;
        }
        for (const minerId of minerIds) {
          const quote = await attempt(call, minerId);
          quotes.push(quote);
          options.onQuote?.(quote, spent);
          if (quote.status === "ok") break;
          if (halt || Date.now() >= deadline) break;
        }
      } else {
        const quote = await attempt(call, null);
        quotes.push(quote);
        options.onQuote?.(quote, spent);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(options.concurrency ?? 4, calls.length) }, () => worker()));

  const handled = new Set(quotes.map((q) => q.id));
  for (const call of calls) {
    if (handled.has(call.id)) continue;
    const skipped = emptyQuote(call, "skipped", halt ? "engine halted" : "deadline reached");
    quotes.push(skipped);
    options.onQuote?.(skipped, spent);
  }
  return quotes;
}
