import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  signalHash: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "invalid signal hash" }, { status: 400 });
  }
  const url = `https://devnode.telegraphprotocol.com/engine/v1/signal/${parsed.data.signalHash}`;
  const response = await fetch(url, { cache: "no-store" });
  const text = await response.text();
  return new Response(text, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
  });
}
