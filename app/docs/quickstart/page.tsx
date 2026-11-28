import Link from "next/link";
import DocsShell from "@/components/DocsShell";

export default function Quickstart() {
  return (
    <DocsShell
      title="Quickstart"
      subtitle="From a fresh checkout to a receipted paper trade card."
      toc={[
        { id: "requirements", label: "Requirements" },
        { id: "install", label: "Install" },
        { id: "key", label: "Get a key" },
        { id: "run", label: "Run the app" },
        { id: "first-schedule", label: "Your first trade card" },
        { id: "verify", label: "Verify a signal" },
      ]}
    >
      <h2 id="requirements">Requirements</h2>
      <ul>
        <li>Node.js 22 or newer and pnpm.</li>
        <li>An Anjoman account with test USDC from the faucet. The live faucet gives 5 USDC once per 24 hours.</li>
        <li>A key with escrow funded from the Account &amp; Billing page.</li>
      </ul>
      <div className="doc-callout">The key is a server secret. It belongs in <code>.env.local</code>, never in a client component or a committed file.</div>

      <h2 id="install">Install</h2>
      <pre><code>{`git clone <your-repo> tawt
cd tawt
pnpm install`}</code></pre>

      <h2 id="key">Get a key</h2>
      <p>Create a key at <code>anjoman.ai/dashboard/api-keys</code>. Copy it once, Anjoman keeps only a fingerprint. Put it in a local file:</p>
      <pre><code>{`cp .env.example .env.local
# .env.local
TELEGRAPH_API_KEY=anjoman_your_key_here`}</code></pre>
      <p>Claim test USDC at <code>/dashboard/faucet</code>, then use <strong>Add to escrow</strong>. Calls are paid from escrow, not from the wallet balance.</p>

      <h2 id="run">Run the app</h2>
      <pre><code>{`pnpm dev        # http://localhost:3000
pnpm test       # unit + contract checks
pnpm typecheck
pnpm build`}</code></pre>
      <p><code>/api/health</code> reports whether the key is present, the Telegraph base is reachable and the current escrow balance.</p>

      <h2 id="first-schedule">Your first schedule</h2>
      <ol>
        <li>Open <Link href="/app">/app</Link>. The Desk tab starts with a copper route from Shanghai to Rotterdam and all five modules selected.</li>
        <li>Press <strong>Build trade</strong>. The plan lists the focused calls, then receipts land one by one.</li>
        <li>Read the trade card: escalation, composite signal, expected profit and loss, intelligence spend, profit and loss per dollar, and findings by module.</li>
        <li>Open any receipt row to see the raw answer and the payment rows behind it.</li>
      </ol>
      <p>A focused desk run buys 14 answers: four power checks, six module checks and four hourly prices. It stays inside the $0.50 budget.</p>

      <h2 id="verify">Verify a signal</h2>
      <p>Open a receipt and press <strong>Verify signal</strong>. The app proxies the signal hash to <code>GET /engine/v1/signal/&#123;hash&#125;</code> and shows the raw JSON. A verified hash proves the answer was recorded by Telegraph.</p>
      <p>Next: <Link href="/docs/desk-modules">read the module reference</Link> to see every intent the desk can buy.</p>
    </DocsShell>
  );
}
