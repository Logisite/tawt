import { z } from "zod";
import { buildRun } from "@/lib/engine";
import { siteSchema } from "@/lib/engine/config";
import type { RunEvent } from "@/lib/engine/types";
import { buildDeskRun } from "@/lib/desk/engine";
import { tradeSchema } from "@/lib/desk/schema";
import type { DeskEvent } from "@/lib/desk/types";
import { allRuns, getRunByClientRunId, saveRun } from "@/lib/store/run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const bodySchema = z.object({
  clientRunId: z.string().uuid(),
  site: siteSchema.optional(),
  trade: tradeSchema.optional(),
}).refine((data) => Boolean(data.trade ?? data.site), "site or trade is required");

export async function GET() {
  return Response.json(allRuns());
}

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "invalid request", detail: parsed.error.flatten() }, { status: 400 });
  }

  const existing = getRunByClientRunId(parsed.data.clientRunId);
  if (existing) return Response.json(existing);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: RunEvent | DeskEvent) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        if (parsed.data.trade) {
          const run = await buildDeskRun(parsed.data.trade, parsed.data.clientRunId, send);
          saveRun(run);
        } else if (parsed.data.site) {
          const run = await buildRun(parsed.data.site, parsed.data.clientRunId, send);
          saveRun(run);
        }
      } catch (error) {
        send({ type: "error", message: error instanceof Error ? error.message : String(error) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
