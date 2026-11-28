import DocsShell from "@/components/DocsShell";

export default function Operations() {
  return (
    <DocsShell
      title="Operations"
      subtitle="Secrets, storage, build and submission facts."
      toc={[
        { id: "secrets", label: "Secrets" },
        { id: "storage", label: "Storage" },
        { id: "build", label: "Build and checks" },
        { id: "submission", label: "Submission facts" },
      ]}
    >
      <h2 id="secrets">Secrets</h2>
      <p><code>TELEGRAPH_API_KEY</code> is read only by the server module. There is no <code>NEXT_PUBLIC_</code> variant, no route that echoes it, and the log lines redact the Authorization header. <code>.env.local</code> is gitignored, and the repository is scanned for key-shaped strings before submit.</p>
      <p>The key was written locally by a write-only transfer during setup; it never appeared in chat, screenshots or tracked files.</p>

      <h2 id="storage">Storage</h2>
      <p>Runs are kept in an in-process map with indexes by id and client run id. That is enough for the demo and share links within one server process. If a database is added later, the snapshot shape stays the same: site, quotes, 24 hours, verdict, savings, actual spend and status.</p>

      <h2 id="build">Build and checks</h2>
      <pre><code>{`pnpm install
pnpm test        # 11 tests: math, hysteresis, planner, lease derivation
pnpm typecheck
pnpm build
pnpm start`}</code></pre>
      <p>Runtime is Node.js with a 60-second maximum on the run route. The engine uses concurrency 4, a 50-second soft deadline and a token bucket below the key&apos;s 30/min limit.</p>

      <h2 id="submission">Submission facts</h2>
      <table>
        <thead><tr><th>Item</th><th>Value</th></tr></thead>
        <tbody>
          <tr><td>Hackathon</td><td>Telegraph Hackathon Season II, Apps &amp; Agents, Mission 12</td></tr>
          <tr><td>Deadline</td><td>1 Dec 2026, 23:59 UTC</td></tr>
          <tr><td>Network</td><td>Ethereum Sepolia testnet, faucet USDC</td></tr>
          <tr><td>Run id</td><td>95d51750-a3e2-415c-bcb2-e36a9519656a</td></tr>
          <tr><td>Spend</td><td>$0.28 for 28 paid calls, 28 receipt rows</td></tr>
          <tr><td>Signal hashes</td><td>27, verifiable on the devnode</td></tr>
        </tbody>
      </table>
      <p>No dispatch, no trading, no synthetic prices, no invented hashes, no shared code with the other submission.</p>
    </DocsShell>
  );
}
