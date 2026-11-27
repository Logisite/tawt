/**
 * Derives an auditable AI-lease comparable from a receipted WEB_SEARCH answer.
 * The search often returns published deal sizes rather than a per-MW rate, so
 * we compute the rate from total contract value / MW / years / 8760 and keep
 * the exact derivation for display.
 */
export function deriveLeaseRate(reply: any): { rate: number | null; source: string | null } {
  const result = reply?.result;
  const texts: string[] = [];
  if (typeof result?.result?.answer === "string") texts.push(result.result.answer);
  for (const item of result?.findings?.items ?? []) {
    if ((item.name === "answer" || item.name === "signal") && typeof item.value === "string") {
      texts.push(item.value);
    }
  }
  const text = texts.join(" ");

  const direct = /\$\s?(\d+(?:\.\d+)?)\s*(?:\/|per\s+)(?:MW|megawatt)[-\s]?(?:hour|h)\b/i.exec(text);
  if (direct) {
    const rate = Number(direct[1]);
    if (rate >= 1 && rate <= 1000) return { rate, source: "quoted $/MW-hour" };
  }

  const deal = /\$\s?(\d+(?:\.\d+)?)\s*(billion|million)\b(.{0,200}?)(\d+(?:\.\d+)?)\s*[\u2011\u2013\u2012-]?\s*(?:year|yr)s?\b/is.exec(text);
  if (!deal) return { rate: null, source: null };

  const tail = text.slice(deal.index + deal[0].length, deal.index + deal[0].length + 140);
  const megawatts = /(\d+(?:\.\d+)?)\s*MW\b/i.exec(tail) ?? /(\d+(?:\.\d+)?)\s*MW\b/i.exec(deal[3]);
  if (!megawatts) return { rate: null, source: null };

  const total = Number(deal[1]) * (deal[2].toLowerCase() === "billion" ? 1e9 : 1e6);
  const years = Number(deal[4]);
  const mw = Number(megawatts[1]);
  if (!(total > 0) || !(years > 0) || !(mw > 0)) return { rate: null, source: null };

  const rate = total / (mw * years * 8760);
  if (rate < 1 || rate > 1000) return { rate: null, source: null };
  return {
    rate: Math.round(rate * 100) / 100,
    source: `$${deal[1]}${deal[2].toLowerCase() === "billion" ? "B" : "M"} / ${mw} MW / ${years} years`,
  };
}
