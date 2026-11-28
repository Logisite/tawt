import DocsShell from "@/components/DocsShell";

export default function Receipts() {
  return (
    <DocsShell
      title="Budget and receipts"
      subtitle="How spend is capped, recorded and verified."
      toc={[
        { id: "plan", label: "The plan" },
        { id: "caps", label: "Caps and stopping" },
        { id: "ledger", label: "The ledger" },
        { id: "verify", label: "Verification" },
        { id: "quote", label: "NO QUOTE" },
      ]}
    >
      <h2 id="plan">The plan</h2>
      <p>Each run starts with four fixed checks — hashprice, AI lease comparable, weather and news — followed by 24 hourly prices. The default plan is 28 calls with a typical cost of $0.28. The budget chip shows the limit before any spend starts, and the streamed <code>plan</code> event lists every call.</p>
      <p>Hours are prioritised when the budget cannot cover all 24: the 17:00–22:00 Pacific peak, the hours adjacent to it, then the rest earliest first. Unbought hours are marked NO QUOTE.</p>

      <h2 id="caps">Caps and stopping</h2>
      <table>
        <thead><tr><th>Call</th><th>Local cap</th><th>Why</th></tr></thead>
        <tbody>
          <tr><td>Hashprice</td><td>$0.02</td><td>routed ask can use two miners</td></tr>
          <tr><td>Lease / weather / news</td><td>$0.01 each</td><td>usually one miner</td></tr>
          <tr><td>Each LMP hour</td><td>$0.01</td><td>pinned single miner</td></tr>
        </tbody>
      </table>
      <p>These caps are local planning numbers, not sent to Telegraph. Before each call the engine reserves its cap and refuses if the reservation would exceed the budget. After the reply it reads <code>result.cost_usd_total ?? result.cost_usd</code> and sums <code>payments[].amount_uusdc</code> as the actual spend.</p>
      <div className="doc-callout">A routed hashprice ask in the probe cost $0.02 with two payment rows. That is why the guard exists and why the estimate is not simply 28 × $0.01.</div>

      <h2 id="ledger">The ledger</h2>
      <p>One ledger row is written per payment. Each row carries the intent, the hour where relevant, the miner id, the amount in micro-USDC, a receipt hash, the signal hash and a status of ok, failed, skipped or unknown. Failed rows stay visible: hiding a failure would hide spend.</p>
      <p>A mount in the receipts rail is <code>amount_uusdc / 1,000,000</code>. The field is a string in the live reply.</p>

      <h2 id="verify">Verification</h2>
      <p>Pressing <strong>Verify signal</strong> sends the hash to <code>POST /api/verify</code>, which proxies <code>GET https://devnode.telegraphprotocol.com/engine/v1/signal/&#123;hash&#125;</code> and returns the raw body. Nothing is edited or reformatted. A hash that does not resolve is flagged in the run diagnostics.</p>

      <h2 id="quote">NO QUOTE</h2>
      <p>An hour with no answer, a non-numeric price, a real-time market, the wrong currency or a malformed result is NO QUOTE. It stays grey, has no receipt and never becomes a run hour. Replay of a run is verbatim: same hashes, amounts, receipts and timestamps, with a persistent banner; replay never mixes with live data.</p>
    </DocsShell>
  );
}
