type RegistryMiner = {
  id: number | string;
  slug: string;
  description: string | null;
  activation_status?: string | null;
  supported_intents?: string[] | null;
  total_requests_served?: number | null;
};

const SOURCES = [
  "https://devnode.telegraphprotocol.com/engine/v1/intents/GRID_POWER_PRICE_GENERAL",
  "https://devnode.telegraphprotocol.com/api/miners",
];

let registryCache: Promise<RegistryMiner[]> | null = null;

async function fetchMinerList(url: string): Promise<RegistryMiner[]> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const body = await response.json();
  const list = Array.isArray(body) ? body : (body.miners ?? []);
  if (!Array.isArray(list) || list.length === 0) throw new Error("empty miner list");
  return list as RegistryMiner[];
}

function registry(): Promise<RegistryMiner[]> {
  if (!registryCache) {
    registryCache = (async () => {
      let lastError: unknown;
      for (const source of SOURCES) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            return await fetchMinerList(source);
          } catch (error) {
            lastError = error;
            await new Promise((resolve) => setTimeout(resolve, 250));
          }
        }
      }
      throw lastError ?? new Error("miner registry unavailable");
    })().catch((error) => {
      registryCache = null;
      throw error;
    });
  }
  return registryCache;
}

/**
 * Resolve active miners that actually publish CAISO day-ahead LMPs for the
 * requested hub. No miner id is hardcoded; the optional env override exists
 * only for a manual recovery during the hackathon.
 */
export async function resolveLmpMiners(zone: string): Promise<string[]> {
  const override = process.env.LMP_MINER_ID;
  if (override) return [override];

  const miners = await registry();
  const zoneLower = zone.toLowerCase();
  const matches = miners
    .filter((miner) => {
      const description = (miner.description ?? "").toLowerCase();
      const serves = miner.supported_intents
        ? miner.supported_intents.includes("GRID_POWER_PRICE_GENERAL")
        : true;
      const active = miner.activation_status ? miner.activation_status === "active" : true;
      return (
        serves &&
        active &&
        (description.includes("caiso") || description.includes("california iso")) &&
        description.includes("day-ahead") &&
        description.includes(zoneLower)
      );
    })
    .sort((a, b) => (b.total_requests_served ?? 0) - (a.total_requests_served ?? 0));

  return matches.map((miner) => String(miner.id));
}
