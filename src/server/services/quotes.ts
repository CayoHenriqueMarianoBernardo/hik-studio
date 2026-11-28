import "server-only";
import { after } from "next/server";
import { z } from "zod";
import { formatBRL } from "@/lib/utils";
import { computeQuote, type QuoteLine, type QuoteSelection } from "@/lib/quote";
import { db } from "../db";
import { notifyAdmins } from "../push";
import { DomainError } from "../errors";
import { randomToken, sha256 } from "../security/tokens";
import { quoteContactSchema } from "../validation";
import { getQuoteCatalog } from "./catalog";

export type QuoteSnapshot = {
  base: string;
  addons: string[];
  pages: number;
  urgency: string;
  lines: QuoteLine[];
  urgencyPercent: number;
};

export async function createQuote(sel: QuoteSelection, contact: z.infer<typeof quoteContactSchema>) {
  const { options, pricing } = await getQuoteCatalog();
  const result = computeQuote(options, pricing, sel);
  if (!result.complete) throw new DomainError("QUOTE_INCOMPLETE", "Escolha o tipo de site e o prazo para gerar o orçamento.");

  const label = (id: string | null) => options.find((o) => o.id === id)?.label ?? "";
  const snapshot: QuoteSnapshot = {
    base: label(sel.baseId),
    addons: sel.addonIds.map(label).filter(Boolean),
    pages: sel.pages,
    urgency: label(sel.urgencyId),
    lines: result.lines,
    urgencyPercent: result.urgency?.percent ?? 0,
  };

  const token = randomToken(18);
  await db.quote.create({
    data: {
      tokenHash: sha256(token),
      name: contact.name,
      email: contact.email,
      whatsapp: contact.whatsapp,
      notes: contact.notes,
      snapshot,
      minCents: result.minCents,
      maxCents: result.maxCents,
      days: result.days,
    },
  });
  after(() =>
    notifyAdmins({
      title: "Novo orçamento 💰",
      body: `${contact.name} · ${snapshot.base} · ${formatBRL(result.minCents)} – ${formatBRL(result.maxCents)}`,
      url: "/admin/orcamentos",
      tag: "quote",
    }),
  );
  return token;
}

export async function getQuoteByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(token)) return null;
  const q = await db.quote.findUnique({ where: { tokenHash: sha256(token) } });
  return q ? { ...q, snapshot: q.snapshot as unknown as QuoteSnapshot } : null;
}
