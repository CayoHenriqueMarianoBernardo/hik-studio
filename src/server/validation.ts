import { z } from "zod";
import { MAX_PAGES, MIN_PAGES } from "@/lib/quote";
import { onlyDigits } from "@/lib/utils";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, msg: string) => z.string().trim().min(1, msg).max(max);

export const emailField = z.string().trim().toLowerCase().pipe(z.email("E-mail inválido").max(160));

export const phoneField = z
  .string()
  .trim()
  .transform(onlyDigits)
  .pipe(z.string().min(10, "WhatsApp com DDD, só números").max(13, "Número longo demais"));

/** Converte "1.234,50" ou "1234.5" em centavos. */
export const moneyField = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const normalized = v.replace(/[R$\s.]/g, "").replace(",", ".");
    const n = Number(normalized);
    if (!normalized || !Number.isFinite(n) || n < 0 || n > 1_000_000) {
      ctx.addIssue({ code: "custom", message: "Valor inválido" });
      return z.NEVER;
    }
    return Math.round(n * 100);
  });

const intField = (min: number, max: number) => z.coerce.number().int("Número inteiro").min(min).max(max);

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1).max(200),
});

export const quoteSelectionSchema = z.object({
  baseId: z.string().min(1).max(40),
  addonIds: z.array(z.string().min(1).max(40)).max(30),
  pages: intField(MIN_PAGES, MAX_PAGES),
  urgencyId: z.string().min(1).max(40),
});

export const quoteContactSchema = z.object({
  name: required(100, "Conte seu nome"),
  email: emailField,
  whatsapp: z.union([z.literal(""), phoneField]),
  notes: text(1500),
});

export const bookingSchema = z.object({
  startsAt: z.iso.datetime({ offset: true }),
  name: required(100, "Conte seu nome"),
  email: emailField,
  whatsapp: phoneField,
  company: text(120),
  projectType: text(80),
  message: text(2000),
  quoteToken: z.string().max(100).optional().default(""),
  stamp: z.string().max(200).optional(),
  turnstile: z.string().max(2048).optional(),
  // armadilha para robôs: humanos não veem este campo
  website: z.string().max(0, "Envio inválido").optional().default(""),
});

export const packageSchema = z.object({
  name: required(60, "Dê um nome ao pacote"),
  tagline: text(140),
  fromPrice: moneyField,
  deliveryDays: intField(1, 365),
  features: z
    .string()
    .max(3000)
    .transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 20)),
  highlighted: z.literal("on").optional().transform(Boolean),
  active: z.literal("on").optional().transform(Boolean),
  sortOrder: intField(0, 999),
});

export const quoteOptionSchema = z.object({
  kind: z.enum(["BASE", "ADDON", "URGENCY"]),
  label: required(60, "Dê um nome à opção"),
  description: text(200),
  icon: z.string().trim().regex(/^[a-z0-9-]{1,40}$/, "Use o nome do ícone em minúsculas, ex.: globe"),
  price: moneyField,
  days: intField(0, 365),
  pricePercent: intField(-90, 300),
  daysPercent: intField(10, 300),
  active: z.literal("on").optional().transform(Boolean),
  sortOrder: intField(0, 999),
});

export const settingsSchema = z.object({
  whatsapp: phoneField,
  contactEmail: z.union([z.literal(""), emailField]),
  meetingMinutes: intField(15, 180),
  minNoticeHours: intField(0, 336),
  maxDaysAhead: intField(1, 120),
  includedPages: intField(1, MAX_PAGES),
  extraPagePrice: moneyField,
  extraPageDays: intField(0, 30),
  rangeSpreadPercent: intField(0, 100),
});

export const ruleSchema = z
  .object({
    weekday: intField(0, 6),
    start: z.string().regex(/^\d{2}:\d{2}$/),
    end: z.string().regex(/^\d{2}:\d{2}$/),
  });

export const blockedDateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  reason: text(100),
});

export const bookingUpdateSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "DONE", "CANCELLED", "NO_SHOW"]),
  meetingUrl: z.union([z.literal(""), z.url("Link inválido").max(300).refine((v) => v.startsWith("https://"), "Use um link https://")]),
  adminNotes: text(3000),
});

export const quoteUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "WON", "LOST"]),
  adminNotes: text(3000),
});

export const passwordChangeSchema = z
  .object({
    current: z.string().min(1, "Informe a senha atual").max(200),
    next: z.string().min(12, "Use pelo menos 12 caracteres").max(200),
    confirm: z.string().max(200),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "As senhas não conferem" });
