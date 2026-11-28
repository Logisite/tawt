import { CURVE, HASH_BE } from "./data";

const W = 1000;
const H = 190;
const LO = 38;
const HI = 51;

const x = (index: number) => (index / 23) * (W - 24) + 12;
const y = (value: number) => 12 + ((HI - value) / (HI - LO)) * (H - 40);
const points = CURVE.map((value, index) => `${x(index)},${y(value)}`).join(" ");

export default function SignalTrace() {
  return (
    <section className="signal-trace border-t border-zinc-900/80">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <span className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">Signal trace · NP15 · 27 Nov</span>
          <span className="font-mono text-[11px] text-zinc-500">24 receipted hours · hash $43.73 · lease $139.52 per MWh</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" aria-label="Real day-ahead LMP curve with hash break-even">
          <line x1="12" x2={W - 12} y1={y(HASH_BE)} y2={y(HASH_BE)} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="6 5" />
          {CURVE.map((value, index) => (
            <rect
              key={index}
              className="trace-bar"
              x={x(index) - 7}
              y={Math.min(y(value), y(HASH_BE))}
              width="14"
              height={Math.max(2, Math.abs(y(value) - y(HASH_BE)))}
              rx="2"
              fill={value > HASH_BE ? "#b91c1c" : "#15803d"}
              opacity="0.75"
            />
          ))}
          <polyline className="trace-line" points={points} fill="none" stroke="#f4f4f5" strokeWidth="2" strokeLinejoin="round" />
          <text x="16" y={y(HASH_BE) - 6} fill="#fbbf24" fontSize="11">hash break-even</text>
        </svg>
      </div>
    </section>
  );
}
