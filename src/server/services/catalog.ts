import "server-only";
import { db } from "../db";
import type { PricedOption, PricingSettings } from "@/lib/quote";

export async function getSettings() {
  return db.settings.upsert({ where: { id: 1 }, create: { id: 1 }, update: {} });
}

export function getActivePackages() {
  return db.package.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { fromPriceCents: "asc" }] });
}

export async function getQuoteCatalog(): Promise<{ options: PricedOption[]; pricing: PricingSettings }> {
  const [rows, s] = await Promise.all([
    db.quoteOption.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    getSettings(),
  ]);
  return {
    options: rows.map((o) => ({
      id: o.id,
      kind: o.kind,
      label: o.label,
      description: o.description,
      icon: o.icon,
      priceCents: o.priceCents,
      days: o.days,
      pricePercent: o.pricePercent,
      daysPercent: o.daysPercent,
    })),
    pricing: {
      includedPages: s.includedPages,
      extraPagePriceCents: s.extraPagePriceCents,
      extraPageDays: s.extraPageDays,
      rangeSpreadPercent: s.rangeSpreadPercent,
    },
  };
}
