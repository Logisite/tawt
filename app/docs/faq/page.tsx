import Link from "next/link";
import DocsShell from "@/components/DocsShell";

export default function Faq() {
  return (
    <DocsShell
      title="FAQ"
      subtitle="Short answers to the questions that come up first."
      toc={[
        { id: "q1", label: "Is this a trading bot?" },
        { id: "q2", label: "Does it use mainnet money?" },
        { id: "q3", label: "Why pinned miners?" },
        { id: "q4", label: "Why 24 hours?" },
        { id: "q5", label: "What if the lease rate is missing?" },
        { id: "q6", label: "Can I lose money on a run?" },
        { id: "q7", label: "Where is the demo video?" },
      ]}
    >
      <h2 id="q1">Is this a trading bot?</h2>
      <p>No. It buys intelligence and returns a recommendation. It does not place trades, submit dispatch instructions or connect to an exchange.</p>

      <h2 id="q2">Does it use mainnet money?</h2>
      <p>No. Every call is paid from Sepolia test USDC obtained from the Anjoman faucet. The escrow balance is a test balance and the receipts are testnet receipts.</p>

      <h2 id="q3">Why pin a miner for the hourly prices?</h2>
      <p>The router ranks generalists above the CAISO day-ahead miners. A real-time miner cannot answer a future hour, and a generalist may not return a numeric day-ahead LMP. Tawt resolves the live registry by capability and calls that miner directly by id. No id is hardcoded.</p>

      <h2 id="q4">Why 24 hours?</h2>
      <p>One operating day in Pacific time. The day-ahead curve publishes as hourly settlement intervals, so 24 questions map cleanly to 24 decisions. The operating-day picker defaults to the day whose curve is published.</p>

      <h2 id="q5">What if the lease rate is missing?</h2>
      <p>The agent falls back to hash-or-curtail and says so in the run notes. It never invents a comparable or uses a hardcoded rate.</p>

      <h2 id="q6">Can I lose money on a run?</h2>
      <p>Yes, in test USDC: a bad run can spend a few cents and return NO QUOTE hours. The budget refusal, caps and ledger exist to make that spend visible and bounded, not to pretend it cannot happen.</p>

      <h2 id="q7">Where is the demo video?</h2>
      <p>On the <Link href="/#proof">landing page</Link> and in <code>public/demo-fast.webm</code>. It is a real run: the purchase phase is shown at 2× and verification at normal speed. <Link href="/docs/allocation">Read the worked example</Link> for the numbers behind it.</p>
    </DocsShell>
  );
}
