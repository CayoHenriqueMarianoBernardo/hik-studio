import { describe, expect, it } from "vitest";
import { computeQuote, describeDays, type PricedOption } from "@/lib/quote";

const opt = (o: Partial<PricedOption> & Pick<PricedOption, "id" | "kind">): PricedOption => ({
  label: o.id, description: "", icon: "x", priceCents: 0, days: 0, pricePercent: 0, daysPercent: 100, ...o,
});

const options = [
  opt({ id: "landing", kind: "BASE", priceCents: 120000, days: 5 }),
  opt({ id: "admin", kind: "ADDON", priceCents: 90000, days: 4 }),
  opt({ id: "blog", kind: "ADDON", priceCents: 50000, days: 2 }),
  opt({ id: "normal", kind: "URGENCY" }),
  opt({ id: "urgente", kind: "URGENCY", pricePercent: 35, daysPercent: 60 }),
  opt({ id: "calma", kind: "URGENCY", pricePercent: -10, daysPercent: 140 }),
];
const pricing = { includedPages: 3, extraPagePriceCents: 25000, extraPageDays: 1, rangeSpreadPercent: 20 };

describe("computeQuote", () => {
  it("soma base, adicionais e páginas extras", () => {
    const r = computeQuote(options, pricing, { baseId: "landing", addonIds: ["admin", "blog"], pages: 5, urgencyId: "normal" });
    expect(r.subtotalCents).toBe(120000 + 90000 + 50000 + 2 * 25000);
    expect(r.minCents).toBe(310000);
    expect(r.maxCents).toBe(370000); // 3.720 arredondado para múltiplo de R$ 50
    expect(r.days).toBe(5 + 4 + 2 + 2);
    expect(r.complete).toBe(true);
  });

  it("aplica urgência no preço e no prazo", () => {
    const r = computeQuote(options, pricing, { baseId: "landing", addonIds: [], pages: 3, urgencyId: "urgente" });
    expect(r.minCents).toBe(160000); // 1.620 → 1.600
    expect(r.days).toBe(3);
  });

  it("desconto por prazo folgado", () => {
    const r = computeQuote(options, pricing, { baseId: "landing", addonIds: [], pages: 1, urgencyId: "calma" });
    expect(r.minCents).toBe(110000); // 1.080 → 1.100
    expect(r.days).toBe(7);
  });

  it("ignora ids desconhecidos, duplicados e de tipo errado", () => {
    const r = computeQuote(options, pricing, { baseId: "admin", addonIds: ["blog", "blog", "landing", "xxx"], pages: 3, urgencyId: "blog" });
    expect(r.lines.map((l) => l.label)).toEqual(["blog"]);
    expect(r.complete).toBe(false);
  });

  it("limita o número de páginas", () => {
    const r = computeQuote(options, pricing, { baseId: "landing", addonIds: [], pages: 999, urgencyId: "normal" });
    expect(r.lines.at(-1)?.label).toBe("27 páginas extras");
  });
});

describe("describeDays", () => {
  it("formata prazos", () => {
    expect(describeDays(0)).toBe("—");
    expect(describeDays(1)).toBe("1 dia útil");
    expect(describeDays(5)).toBe("5 dias úteis");
    expect(describeDays(10)).toBe("2 semanas");
    expect(describeDays(13)).toBe("2 a 3 semanas");
  });
});
