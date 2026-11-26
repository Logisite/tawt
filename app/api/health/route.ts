import { escrowBalance } from "@/lib/telegraph/client";
import { countRuns } from "@/lib/store/run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const keyPresent = Boolean(process.env.TELEGRAPH_API_KEY);
  let baseReachable = false;
  let balance: unknown = null;
  try {
    balance = await escrowBalance();
    baseReachable = true;
  } catch {
    baseReachable = false;
  }
  return Response.json({
    keyPresent,
    baseReachable,
    balance,
    storedRuns: countRuns(),
    base: "https://backend.telegraphprotocol.com",
  });
}
