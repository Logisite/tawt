"use client";

import type { HourDecision } from "@/lib/engine/types";

const W = 900;
const H = 216;
const LEFT = 44;
const RIGHT = 70;
const TOP = 18;
const BOTTOM = 34;

const colors: Record<string, string> = {
  RUN: "#16a34a",
  CURTAIL: "#dc2626",
  THIN: "#d97706",
  "NO QUOTE": "#334155",
};

export default function MarginChart({ hours, leaseRate = null }: { hours: HourDecision[]; leaseRate?: number | null }) {
  const be = hours[0]?.breakEvenLmp ?? 0;
  const values = hours.map((h) => h.lmpUsdPerMwh).filter((v): v is number => v !== null);
  if (values.length === 0) {
    return <div className="flex h-[216px] items-center justify-center text-sm text-muted-foreground">No prices bought yet.</div>;
  }

  const lo = Math.min(...values, be);
  const hi = Math.max(...values, be);
  const pad = Math.max(1, (hi - lo) * 0.18);
  const bottomValue = lo - pad;
  const topValue = hi + pad;
  const plotW = W - LEFT - RIGHT;
  const plotH = H - TOP - BOTTOM;
  const x = (i: number) => LEFT + (i * plotW) / 23;
  const y = (v: number) => TOP + ((topValue - v) / (topValue - bottomValue)) * plotH;
  const beY = y(be);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Day-ahead LMP by hour against the break-even price">
      {[bottomValue, (bottomValue + topValue) / 2, topValue].map((v) => (
        <g key={v}>
          <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} stroke="#334155" strokeWidth="1" />
          <text x={W - RIGHT + 6} y={y(v) + 4} fill="#94a3b8" fontSize="11">${v.toFixed(0)}</text>
        </g>
      ))}

      {hours.map((h, i) => {
        const v = h.lmpUsdPerMwh;
        if (v === null) {
          return <rect key={i} x={x(i) - 12} y={H - BOTTOM - 6} width="24" height="6" fill={colors["NO QUOTE"]} rx="2" />;
        }
        const top = Math.min(y(v), beY);
        const height = Math.max(2, Math.abs(y(v) - beY));
        return (
          <rect key={i} x={x(i) - 12} y={top} width="24" height={height} rx="2" fill={colors[h.verdict] ?? colors.RUN} opacity="0.75" />
        );
      })}

      <polyline
        points={hours.map((h, i) => (h.lmpUsdPerMwh === null ? null : `${x(i)},${y(h.lmpUsdPerMwh)}`)).filter(Boolean).join(" ")}
        fill="none"
        stroke="#f8fafc"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <line x1={LEFT} x2={W - RIGHT} y1={beY} y2={beY} stroke="#fbbf24" strokeWidth="2" strokeDasharray="7 5" />
      <text x={LEFT + 4} y={beY - 6} fill="#fbbf24" fontSize="12">hash break-even ${be.toFixed(2)}/MWh</text>

      {leaseRate !== null && leaseRate >= bottomValue && leaseRate <= topValue && (
        <>
          <line x1={LEFT} x2={W - RIGHT} y1={y(leaseRate)} y2={y(leaseRate)} stroke="#60a5fa" strokeWidth="2" strokeDasharray="3 4" />
          <text x={W - RIGHT - 4} y={y(leaseRate) - 6} fill="#60a5fa" fontSize="12" textAnchor="end">AI lease ${leaseRate.toFixed(2)}/MWh</text>
        </>
      )}

      {hours.map((h, i) =>
        i % 3 === 0 ? (
          <text key={h.hour} x={x(i)} y={H - 10} fill="#94a3b8" fontSize="11" textAnchor="middle">
            {String(h.hour).padStart(2, "0")}
          </text>
        ) : null,
      )}
    </svg>
  );
}
