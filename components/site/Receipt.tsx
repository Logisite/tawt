const LINES = [
  { label: "Route and cargo", value: "no quote", ok: false },
  { label: "Weather and physical risk", value: "0.01", ok: true },
  { label: "Counterparty and compliance", value: "0.01", ok: true },
  { label: "Price and spread", value: "no quote", ok: false },
  { label: "Power and compute", value: "0.01", ok: true },
];

const TOTALS = [
  { label: "Paid calls", value: "14" },
  { label: "Intelligence spend", value: "$0.07" },
  { label: "Budget", value: "$0.50" },
  { label: "Composite signal", value: "50" },
];

function Rule() {
  return <div className="my-4 border-t border-dashed border-[var(--t-line-strong)]" />;
}

/**
 * The receipt is the product in one object: every line is a purchased input,
 * and the tail is the decision. Numbers come from run 417431ea, see
 * docs/PROOF.md. Nothing here is illustrative.
 */
export function Receipt() {
  return (
    <div className="t-receipt w-full max-w-[342px] px-5 pb-8 pt-5 font-mono text-[10.5px] leading-none text-[var(--t-ink)]">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-semibold tracking-[0.18em]">TAWT DESK</span>
        <span className="text-[10px] text-[var(--t-faint)]">RUN 417431EA</span>
      </div>
      <p className="mt-2 text-[10.5px] leading-4 text-[var(--t-mute)]">
        paper copper · 25,000 t · Shanghai to Rotterdam
      </p>
      <Rule />
      <div className="space-y-2">
        {LINES.map((line) => (
          <div key={line.label} className="flex items-baseline justify-between gap-3">
            <span className="text-[var(--t-soft)]">{line.label}</span>
            <span
              className={
                line.ok
                  ? "tnum shrink-0 text-[var(--t-seal)]"
                  : "shrink-0 text-[10px] uppercase tracking-[0.08em] text-[var(--t-faint)]"
              }
            >
              {line.ok ? `${line.value} paid` : line.value}
            </span>
          </div>
        ))}
      </div>
      <Rule />
      <div className="space-y-2">
        {TOTALS.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3">
            <span className="text-[var(--t-mute)]">{row.label}</span>
            <span className="tnum text-[var(--t-ink)]">{row.value}</span>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[var(--t-mute)]">P&amp;L per intel dollar</span>
          <span className="tnum text-[var(--t-ink)]">$9,500,000</span>
        </div>
      </div>
      <Rule />
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--t-mute)]">Verdict</span>
        <span className="text-[15px] font-semibold tracking-[0.16em] text-[var(--t-ink)]">REJECT</span>
      </div>
      <p className="mt-2 text-[10px] leading-4 text-[var(--t-faint)]">
        counterparty registry returned not active
      </p>
    </div>
  );
}

const REQUESTS = [
  { intent: "LIVE_PORT_CONGESTION_GENERAL", body: "Shanghai", cap: "0.01" },
  { intent: "STORM_ALERT_GENERAL", body: "Rotterdam · 24h", cap: "0.01" },
  { intent: "CORPORATE_REGISTRY_LOOKUP_GENERAL", body: "Meridian Metals BV", cap: "0.01" },
  { intent: "LIVE_SHELF_PRICE_GENERAL", body: "copper · LME", cap: "0.01" },
  { intent: "CRYPTO_PRICE_USD", body: "BTC check", cap: "0.01" },
  { intent: "FX_NOW_EUR", body: "USD", cap: "0.01" },
];

const RECEIPTS = [
  { hash: "0xddb5a62a", what: "port", paid: "0.01" },
  { hash: "0x08b12169", what: "storm", paid: "0.01" },
  { hash: "0x90d31654", what: "registry", paid: "0.01" },
  { hash: "0x4c1f0a77", what: "shelf", paid: "0.01" },
  { hash: "0xa17be302", what: "btc", paid: "0.01" },
  { hash: "0x2f8c55d1", what: "fx", paid: "0.01" },
];

function RequestCard({ item }: { item: (typeof REQUESTS)[number] }) {
  return (
    <div className="t-card">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--t-mute)]">Intent</span>
        <span className="font-mono text-[11px] text-[var(--t-faint)]">cap ${item.cap}</span>
      </div>
      <div>
        <p className="truncate font-mono text-[11px] text-[var(--t-ink)]">{item.intent}</p>
        <p className="mt-2 text-[13px] text-[var(--t-soft)]">{item.body}</p>
      </div>
    </div>
  );
}

function ReceiptCard({ item }: { item: (typeof RECEIPTS)[number] }) {
  return (
    <div className="t-card">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--t-mute)]">Receipt</span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--t-seal)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--t-seal)]" />
          paid
        </span>
      </div>
      <div>
        <p className="font-mono text-[12px] text-[var(--t-ink)]">{item.hash}…</p>
        <p className="mt-2 text-[13px] text-[var(--t-soft)]">
          {item.what} <span className="tnum text-[var(--t-faint)]">· ${item.paid}</span>
        </p>
      </div>
    </div>
  );
}

/**
 * The signature: an intent goes in readable and comes out as a receipt.
 * Two identical tracks move in lockstep, the left half shows the ask, the
 * right half the proof, and the slab hides the seam. Pure CSS, one loop.
 */
export function ReceiptStream() {
  const loop = [...REQUESTS, ...REQUESTS];
  const looped = [...RECEIPTS, ...RECEIPTS];
  return (
    <div
      className="t-stream"
      role="img"
      aria-label="Intelligence requests going in readable and coming out as paid receipts"
    >
      <div className="t-half t-half-in" aria-hidden>
        <div className="t-track t-move">
          {loop.map((item, i) => (
            <RequestCard key={i} item={item} />
          ))}
        </div>
      </div>
      <div className="t-half t-half-out" aria-hidden>
        <div className="t-track t-move">
          {looped.map((item, i) => (
            <ReceiptCard key={i} item={item} />
          ))}
        </div>
      </div>
      <div className="t-slab" aria-hidden>
        <span className="absolute inset-0 z-10 flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--t-copper)]">
          x402
        </span>
      </div>
    </div>
  );
}
