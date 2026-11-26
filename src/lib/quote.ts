/**
 * Cálculo do orçamento. Função pura: roda no navegador (prévia ao vivo) e no servidor
 * (o servidor sempre recalcula, nunca confia no total enviado pelo cliente).
 */

export type QuoteKind = "BASE" | "ADDON" | "URGENCY";

export type PricedOption = {
  id: string;
  kind: QuoteKind;
  label: string;
  description: string;
  icon: string;
  priceCents: number;
  days: number;
  pricePercent: number;
  daysPercent: number;
};

export type PricingSettings = {
  includedPages: number;
  extraPagePriceCents: number;
  extraPageDays: number;
  rangeSpreadPercent: number;
};

export type QuoteSelection = {
  baseId: string | null;
  addonIds: string[];
  pages: number;
  urgencyId: string | null;
};

export type QuoteLine = { label: string; cents: number; days: number };

export type QuoteResult = {
  lines: QuoteLine[];
  subtotalCents: number;
  urgency: { label: string; percent: number } | null;
  minCents: number;
  maxCents: number;
  days: number;
  complete: boolean;
};

export const MIN_PAGES = 1;
export const MAX_PAGES = 30;

/** Arredonda para múltiplos de R$ 50, que é como orçamento de verdade é falado. */
const roundTo50 = (cents: number) => Math.round(cents / 5000) * 5000;

export function computeQuote(options: PricedOption[], settings: PricingSettings, sel: QuoteSelection): QuoteResult {
  const byId = new Map(options.map((o) => [o.id, o]));
  const base = sel.baseId ? byId.get(sel.baseId) : undefined;
  const urgency = sel.urgencyId ? byId.get(sel.urgencyId) : undefined;
  const lines: QuoteLine[] = [];

  if (base?.kind === "BASE") lines.push({ label: base.label, cents: base.priceCents, days: base.days });

  for (const id of new Set(sel.addonIds)) {
    const a = byId.get(id);
    if (a?.kind === "ADDON") lines.push({ label: a.label, cents: a.priceCents, days: a.days });
  }

  const pages = Math.min(MAX_PAGES, Math.max(MIN_PAGES, Math.round(sel.pages || MIN_PAGES)));
  const extra = Math.max(0, pages - settings.includedPages);
  if (extra > 0) {
    lines.push({
      label: `${extra} página${extra > 1 ? "s" : ""} extra${extra > 1 ? "s" : ""}`,
      cents: extra * settings.extraPagePriceCents,
      days: extra * settings.extraPageDays,
    });
  }

  const subtotalCents = lines.reduce((s, l) => s + l.cents, 0);
  const rawDays = lines.reduce((s, l) => s + l.days, 0);
  const u = urgency?.kind === "URGENCY" ? urgency : undefined;
  const total = Math.round((subtotalCents * (100 + (u?.pricePercent ?? 0))) / 100);
  const days = Math.max(rawDays > 0 ? 1 : 0, Math.ceil((rawDays * (u?.daysPercent ?? 100)) / 100));

  const minCents = roundTo50(total);
  const maxCents = roundTo50(total * (1 + settings.rangeSpreadPercent / 100));

  return {
    lines,
    subtotalCents,
    urgency: u ? { label: u.label, percent: u.pricePercent } : null,
    minCents,
    maxCents: Math.max(minCents, maxCents),
    days,
    complete: base?.kind === "BASE" && !!u,
  };
}

/** Semanas aproximadas para exibição ("2 a 3 semanas"). */
export function describeDays(days: number) {
  if (days <= 0) return "—";
  if (days < 7) return days === 1 ? "1 dia útil" : `${days} dias úteis`;
  const weeks = days / 5; // dias úteis por semana
  const lo = Math.max(1, Math.floor(weeks));
  const hi = Math.ceil(weeks);
  return lo === hi ? `${lo} semana${lo > 1 ? "s" : ""}` : `${lo} a ${hi} semanas`;
}
