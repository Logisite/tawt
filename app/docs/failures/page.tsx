import DocsShell from "@/components/DocsShell";

export default function Failures() {
  return (
    <DocsShell
      title="Failure states"
      subtitle="Every unhappy path is visible, priced and explained."
      toc={[
        { id: "taxonomy", label: "Taxonomy" },
        { id: "retry", label: "Retry rules" },
        { id: "partial", label: "Partial runs" },
        { id: "replay", label: "Replay" },
      ]}
    >
      <h2 id="taxonomy">Taxonomy</h2>
      <table>
        <thead><tr><th>Condition</th><th>User sees</th><th>Spend</th></tr></thead>
        <tbody>
          <tr><td>Invalid or expired key (401)</td><td>key rejected, no retry</td><td>$0</td></tr>
          <tr><td>Empty escrow (402)</td><td>funding instruction</td><td>$0</td></tr>
          <tr><td>Rate limit (429)</td><td>queue stops, in-flight calls finish</td><td>partial</td></tr>
          <tr><td>Unknown body field (400)</td><td>our bug: strip raw-node fields</td><td>$0</td></tr>
          <tr><td>Invalid params (400)</td><td>hour NO QUOTE with raw error</td><td>$0</td></tr>
          <tr><td>No compatible miner (503)</td><td>hour NO QUOTE, next CAISO miner tried if budget allows</td><td>$0 for that call</td></tr>
          <tr><td>Malformed result</td><td>failed row, hour NO QUOTE</td><td>charged and shown</td></tr>
          <tr><td>Timeout</td><td>UNKNOWN row, no retry, check the ledger</td><td>unknown</td></tr>
          <tr><td>50s deadline</td><td>partial run, unquoted hours marked</td><td>spent so far</td></tr>
        </tbody>
      </table>

      <h2 id="retry">Retry rules</h2>
      <p>A transport error means no response and therefore no settlement. It is retried up to three times with 300ms and 600ms backoff. An HTTP error with a receipt or payment rows is never retried. A 400 caused by an unknown body field is a code bug, not a retry case.</p>

      <h2 id="partial">Partial runs</h2>
      <p>The run deadline is 50 seconds. At the deadline, queued calls are skipped, in-flight calls finish, and the result is returned as partial. A partial run still has a verdict, a receipt ledger and explicit NO QUOTE hours. A missing hashprice produces no decision at all rather than a fabricated one.</p>

      <h2 id="replay">Replay</h2>
      <p>A replay is a verbatim snapshot of a real run: signal hashes, receipt hashes, amounts, timestamps and verdict. The UI shows a persistent replay banner and the API refuses to mix replay quotes with live ones. A snapshot whose receipt hash does not verify is invalid and must be re-recorded.</p>
    </DocsShell>
  );
}
