import Link from "next/link";
import DocsShell from "@/components/DocsShell";

const rows = [
  ["00", "43.43", "HASH"], ["01", "42.35", "HASH"], ["02", "42.45", "HASH"], ["03", "42.29", "HASH"],
  ["04", "42.44", "HASH"], ["05", "42.95", "HASH"], ["06", "45.01", "HASH"], ["07", "46.85", "HASH"],
  ["08", "44.57", "HASH"], ["09", "43.94", "HASH"], ["10", "40.93", "HASH"], ["11", "41.17", "HASH"],
  ["12", "39.85", "HASH"], ["13", "41.32", "HASH"], ["14", "41.78", "HASH"], ["15", "44.82", "HASH"],
  ["16", "47.58", "LEASE"], ["17", "49.51", "LEASE"], ["18", "47.47", "LEASE"], ["19", "47.06", "LEASE"],
  ["20", "46.24", "LEASE"], ["21", "46.20", "LEASE"], ["22", "46.27", "LEASE"], ["23", "45.50", "LEASE"],
];

export default function Allocation() {
  return (
    <DocsShell
      title="Allocation math"
      subtitle="How the agent chooses between hashing, leasing and curtailing each hour."
      toc={[
        { id: "two-margins", label: "Two margins" },
        { id: "lease-comparable", label: "The lease comparable" },
        { id: "rule", label: "The decision rule" },
        { id: "hysteresis", label: "Hysteresis" },
        { id: "savings", label: "Savings" },
        { id: "worked", label: "Worked example" },
      ]}
    >
      <h2 id="two-margins">Two margins</h2>
      <p>For a site with <code>MW</code> megawatts and <code>PH</code> petahash per second, hash revenue for one hour is the verified hashprice divided by 24 and multiplied by PH. Power cost is the hour&apos;s day-ahead LMP multiplied by MW.</p>
      <pre><code>{`revenue(h)   = hashprice_usd_per_ph_day × PH / 24
power(h)     = LMP(h) × MW
hashMargin(h)= revenue(h) − power(h)
            = (hashBreakEven − LMP(h)) × MW

hashBreakEven = hashprice_usd_per_ph_day × PH / (24 × MW)`}</code></pre>
      <p>The lease margin is simpler: the bought AI lease rate per MW-hour minus the same LMP, multiplied by MW.</p>
      <pre><code>leaseMargin(h) = (leaseUsdPerMwHour − LMP(h)) × MW</code></pre>

      <h2 id="lease-comparable">The lease comparable</h2>
      <p><code>WEB_SEARCH_GENERAL</code> is asked for a published AI data-centre lease comparable. Search answers usually give a whole contract, not a rate, so the app derives one from the receipted text:</p>
      <pre><code>leaseUsdPerMwHour = contractValue / (MW × years × 8760)</code></pre>
      <div className="doc-card"><strong>The run in the demo</strong>The answer contained Cipher Mining&apos;s $5.5 billion, 15-year, 300 MW lease to AWS: $5.5B ÷ (300 × 15 × 8760) = <strong>$139.52 per MW-hour</strong>. The derivation string is stored on the run and shown in the summary rail.</div>
      <p>If no numeric comparable can be derived, the rate is null and the agent falls back to hash-or-curtail. It never invents a rate.</p>

      <h2 id="rule">The decision rule</h2>
      <ol>
        <li>If both margins are negative, the hour is <strong>CURTAIL</strong>.</li>
        <li>Otherwise, take the larger positive margin: <strong>HASH</strong> or <strong>LEASE</strong>.</li>
        <li>If a price is missing, the hour is <strong>NO QUOTE</strong> and is never coloured or counted as a decision.</li>
      </ol>
      <p>Because both margins share the same LMP term, the comparison reduces to <code>hashBreakEven</code> versus <code>leaseUsdPerMwHour</code>. With a lease rate of $139.52 and a hash break-even near $43.73, leasing dominates whenever power is below the lease rate.</p>

      <h2 id="hysteresis">Hysteresis</h2>
      <p>A single hour of LEASE or CURTAIL is flagged <strong>THIN</strong>; the decision only commits on the second consecutive hour. This prevents a one-hour spike from flipping the schedule. HASH is immediate because it is the default operating state.</p>

      <h2 id="savings">Savings</h2>
      <p>Savings are measured against the &quot;always hash&quot; baseline:</p>
      <pre><code>{`curtail benefit  = (LMP − hashBreakEven) × MW   for CURTAIL hours
lease benefit    = (leaseMargin − hashMargin)    for LEASE hours
savings          = Σ benefits − restartCost × curtailEvents`}</code></pre>
      <p>The annualised number is always labelled &quot;if today repeats&quot;. It is not a forecast.</p>

      <h2 id="worked">Worked example</h2>
      <p>Run <code>95d51750-a3e2-415c-bcb2-e36a9519656a</code>, NP15 27 Nov, 800 PH/s on 20 MW. Hashprice $26.24/PH/day gives a $43.73 break-even. The bought lease rate was $139.52/MW-hour.</p>
      <table>
        <thead><tr><th>Hour PT</th><th>LMP $/MWh</th><th>Verdict</th></tr></thead>
        <tbody>{rows.map(([h, price, verdict]) => <tr key={h}><td>{h}:00</td><td>{price}</td><td>{verdict}</td></tr>)}</tbody>
      </table>
      <p>All 24 hours were allocated to LEASE because the bought rate exceeded both the hash break-even and every hour&apos;s LMP. Reported allocation gain: <strong>$2,536.23</strong> against hashing, for $0.28 of data spend.</p>
      <p>See <Link href="/docs/intents">where those numbers came from</Link>.</p>
    </DocsShell>
  );
}
