const BASE = "https://backend.telegraphprotocol.com";

export class TelegraphError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    super(`Telegraph returned HTTP ${status}`);
    this.name = "TelegraphError";
    this.status = status;
    this.body = body;
  }
}

function apiKey(): string {
  const key = process.env.TELEGRAPH_API_KEY;
  if (!key) throw new Error("TELEGRAPH_API_KEY is not set on the server");
  return key;
}

async function request(path: string, body?: unknown, signal?: AbortSignal): Promise<any> {
  const isGet = body === undefined;
  const response = await fetch(`${BASE}${path}`, {
    method: isGet ? "GET" : "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      ...(isGet ? {} : { "Content-Type": "application/json" }),
    },
    ...(isGet ? {} : { body: JSON.stringify(body) }),
    ...(signal ? { signal } : {}),
    ...(isGet ? { cache: "no-store" as const } : {}),
  });
  const text = await response.text();
  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = { raw: text.slice(0, 500) };
  }
  if (!response.ok) throw new TelegraphError(response.status, parsed);
  return parsed;
}

// The Anjoman key accepts only intent and params. Raw-node fields such as
// max_budget_usdc and deadline_ms are rejected with 400 — do not add them here.
export function ask(intent: string, params?: Record<string, unknown>, signal?: AbortSignal) {
  const body = params && Object.keys(params).length > 0 ? { intent, params } : { intent };
  return request("/engine/ask", body, signal);
}

export function askMiner(
  minerId: string,
  intent: string,
  params: Record<string, unknown>,
  signal?: AbortSignal,
) {
  return request(`/engine/ask/${minerId}`, { intent, params }, signal);
}

export function escrowBalance() {
  return request("/engine/escrow/balance");
}

export async function blockTipHeight(): Promise<number> {
  const response = await fetch("https://mempool.space/api/blocks/tip/height", {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`block tip lookup failed: HTTP ${response.status}`);
  const height = Number((await response.text()).trim());
  if (!Number.isInteger(height)) throw new Error("block tip was not an integer");
  return height;
}
