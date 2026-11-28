import DocsShell from "@/components/DocsShell";

export default function Intents() {
  return (
    <DocsShell
      title="Intents and miners"
      subtitle="The exact questions Tawt buys and how it chooses who answers them."
      toc={[
        { id: "request", label: "Request shape" },
        { id: "response", label: "Response shape" },
        { id: "intents", label: "The five intents" },
        { id: "resolution", label: "Miner resolution" },
        { id: "network", label: "Network and limits" },
      ]}
    >
      <h2 id="request">Request shape</h2>
      <p>All calls go to <code>https://backend.telegraphprotocol.com</code> with <code>Authorization: Bearer $TELEGRAPH_API_KEY</code>. The Anjoman wrapper accepts only <code>intent</code> and <code>params</code>:</p>
      <pre><code>{`POST /engine/ask
{ "intent": "MINING_HASHPRICE_VERIFY_GENERAL", "params": { "block_height": 977712 } }

POST /engine/ask/714107
{ "intent": "GRID_POWER_PRICE_GENERAL",
  "params": { "node_or_zone": "NP15", "interval_start": "2026-11-27T18:00:00Z" } }`}</code></pre>
      <div className="doc-callout">Raw-node fields such as <code>max_budget_usdc</code> and <code>deadline_ms</code> are rejected by the key wrapper with 400. Tawt does not send them; the wrapper controls its own budget and deadline.</div>

      <h2 id="response">Response shape</h2>
      <pre><code>{`{
  "result": {
    "miner_id": "714107",
    "result": { "lmp_usd_per_mwh": 40.92992, "market": "DAM", ... },
    "result_shape": "intent",
    "field_status": { "lmp_usd_per_mwh": "ok" },
    "cost_usd": 0.01,
    "cost_usd_total": 0.02,
    "duration_ms": 1901,
    "signal_hash": "0x...",
    "payments": [{ "miner": "...", "amount_uusdc": 10000, "receipt_hash": "0x..." }],
    "delivery": "ranked_fallback"
  },
  "receipt": { "receipt_hash": "0x...", "settlement": "epoch", ... }
}`}</code></pre>
      <p>Ledger rows come from <code>result.payments[]</code>, not the single top-level receipt. A routed question can pay two miners; the hashprice probe did exactly that at $0.02.</p>

      <h2 id="intents">The five intents</h2>
      <table>
        <thead><tr><th>Intent</th><th>Params</th><th>Key fields</th></tr></thead>
        <tbody>
          <tr><td><code>MINING_HASHPRICE_VERIFY_GENERAL</code></td><td><code>block_height</code> (integer)</td><td>hashprice_sats_per_ph_day, hashprice_usd_per_ph_day</td></tr>
          <tr><td><code>GRID_POWER_PRICE_GENERAL</code></td><td><code>node_or_zone</code>, <code>interval_start</code></td><td>lmp_usd_per_mwh, market, currency</td></tr>
          <tr><td><code>WEB_SEARCH_GENERAL</code></td><td><code>query</code></td><td>answer, sources, brief, findings</td></tr>
          <tr><td><code>WEATHER_FORECAST_GENERAL</code></td><td><code>location</code>, <code>window_hours</code></td><td>temp_max_c, condition</td></tr>
          <tr><td><code>NEWS_SEARCH_GENERAL</code></td><td><code>query</code></td><td>answer, brief, sources</td></tr>
        </tbody>
      </table>
      <p>The block height is the one input not bought: it is a public fact read from <code>mempool.space/api/blocks/tip/height</code>.</p>

      <h2 id="resolution">Miner resolution</h2>
      <p>The 24 hourly prices are pinned to a miner that actually publishes CAISO day-ahead LMPs for the chosen hub. The app reads the live registry and filters for active miners whose description contains CAISO/California ISO, day-ahead and the zone. Results are cached per process; if the registry is unreachable the hour is NO QUOTE, not a guessed miner.</p>
      <p>Price questions stay auto-routed. A routed ask may use a second-ranked miner, which is why cost is read from each reply.</p>

      <h2 id="network">Network and limits</h2>
      <ul>
        <li>Ethereum Sepolia escrow, charged in the epoch ledger root. The probe left the $5 balance unbilled at $0.03.</li>
        <li>30 requests per minute per key; four concurrent calls in the engine.</li>
        <li>Observed latency through the key: 1.85s for hashprice, 1.90s for a pinned LMP hour.</li>
        <li>Transport failures are retried up to three times because no response means no settlement. A call that may have settled is never retried.</li>
      </ul>
    </DocsShell>
  );
}
