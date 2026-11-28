"use client";

import type { DeskRun, ModuleKey } from "@/lib/desk/types";

const MODULE_LABEL: Record<ModuleKey, string> = {
  route: "Route and cargo",
  weather: "Weather and risk",
  counterparty: "Counterparty",
  price: "Price and spread",
  power: "Power and compute",
};

function money(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

export default function DeskPanel({ run }: { run: DeskRun }) {
  const card = run.tradeCard;
  if (!card) return null;

  const groups = (Object.keys(MODULE_LABEL) as ModuleKey[]).map((key) => ({
    key,
    findings: card.findings.filter((finding) => finding.module === key),
  }));

  return (
    <section id="verdict" className="border-b border-zinc-800 pb-6">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">Trade card</span>
        <span className="font-mono text-[11px] text-zinc-600">paper position · testnet</span>
      </div>
      <div className="mt-2 flex flex-wrap items-end gap-6">
        <h1 className={`text-5xl font-medium tracking-tight ${card.escalation === "ESCALATE" ? "text-emerald-300" : card.escalation === "REJECT" ? "text-red-300" : "text-amber-300"}`}>
          {card.escalation}
        </h1>
        <div className="font-mono text-xs text-zinc-500">
          composite {card.composite} of {run.tradeInput?.threshold ?? 62} · {card.completeness}% answered
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div><p className="text-[11px] text-zinc-600">Expected P and L</p><p className="font-mono text-lg">{money(card.expectedPnlUsd)}</p></div>
        <div><p className="text-[11px] text-zinc-600">Intelligence spend</p><p className="font-mono text-lg">{money(card.intelligenceSpendUsd)}</p></div>
        <div><p className="text-[11px] text-zinc-600">P and L per dollar</p><p className="font-mono text-lg">{money(card.pnlPerIntelligenceDollar)}</p></div>
        <div><p className="text-[11px] text-zinc-600">Answered fields</p><p className="font-mono text-lg">{card.answeredCount} of {card.findings.length}</p></div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <div key={group.key} className="border-t border-zinc-800 pt-3">
            <p className="text-[11px] uppercase tracking-widest text-zinc-600">{MODULE_LABEL[group.key]}</p>
            <div className="mt-2 space-y-1">
              {group.findings.length === 0 && <p className="text-xs text-zinc-700">not bought</p>}
              {group.findings.map((finding) => (
                <div key={finding.quoteId} className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate text-zinc-400" title={finding.note ?? undefined}>{finding.label}</span>
                  <span className={`shrink-0 font-mono ${finding.status === "ok" ? "text-emerald-500" : "text-red-500"}`}>
                    {finding.status === "ok" ? "receipt" : "no quote"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 text-[11px] text-zinc-600">
        Every field above comes from a paid Telegraph answer. Missing fields stay unquoted. No position is executed.
      </p>
    </section>
  );
}
