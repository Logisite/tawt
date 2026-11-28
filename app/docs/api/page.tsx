import DocsShell from "@/components/DocsShell";

export default function Api() {
  return (
    <DocsShell
      title="API endpoints"
      subtitle="The small server surface behind the single screen."
      toc={[
        { id: "routes", label: "Routes" },
        { id: "runs", label: "POST /api/runs" },
        { id: "events", label: "Event stream" },
        { id: "verify", label: "Verify and health" },
      ]}
    >
      <h2 id="routes">Routes</h2>
      <table>
        <thead><tr><th>Method</th><th>Path</th><th>Purpose</th></tr></thead>
        <tbody>
          <tr><td>GET</td><td><code>/api/runs</code></td><td>List stored runs, newest first</td></tr>
          <tr><td>POST</td><td><code>/api/runs</code></td><td>Plan, buy, decide, persist, stream progress</td></tr>
          <tr><td>GET</td><td><code>/api/runs/:id</code></td><td>Read a stored run for the share link</td></tr>
          <tr><td>POST</td><td><code>/api/verify</code></td><td>Proxy a signal hash to the devnode</td></tr>
          <tr><td>GET</td><td><code>/api/health</code></td><td>Key presence, base reachability, balance</td></tr>
        </tbody>
      </table>

      <h2 id="runs">POST /api/runs</h2>
      <pre><code>{`{
  "clientRunId": "uuid-v4",
  "site": {
    "name": "Fresno", "mw": 20, "phs": 800,
    "zone": "NP15", "market": "CAISO", "city": "Fresno, CA",
    "budgetUsd": 0.30, "restartCostUsd": 0,
    "operatingDay": "2026-11-27"
  }
}`}</code></pre>
      <p>A repeated <code>clientRunId</code> returns the stored run without spending again. The response is <code>application/x-ndjson</code>, so the browser can fill hours as quotes land. Validation failures return a 400 with field errors.</p>

      <h2 id="events">Event stream</h2>
      <pre><code>{`{"type":"plan","calls":[...],"budgetUsd":0.3}
{"type":"quote","quote":{...},"spent":0.03}
{"type":"quote","quote":{...},"spent":0.04}
{"type":"done","run":{...}}
{"type":"error","message":"..."}`}</code></pre>
      <p>Each quote event carries the full ledger row, including payments and signal hash. The <code>done</code> event carries the finished run. The store is in-process, so runs survive navigation within the same server process but not a redeploy.</p>

      <h2 id="verify">Verify and health</h2>
      <pre><code>{`POST /api/verify  { "signalHash": "0x[64 hex]" }
GET  /api/health  -> { keyPresent, baseReachable, balance, storedRuns, base }`}</code></pre>
      <p>The verify route accepts only a 64-hex-character hash and returns the devnode response with its status and content type. Health never echoes the key.</p>
    </DocsShell>
  );
}
