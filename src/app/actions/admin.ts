"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { type ActionResult } from "@/server/errors";
import { DUMMY_HASH, hashPassword, verifyPassword } from "@/server/auth/password";
import { createSession, destroySession, requireAdmin } from "@/server/auth/session";
import { rateLimit } from "@/server/security/rate-limit";
import { humanCheckError } from "@/server/security/human";
import { clientFingerprint, clientIp } from "@/server/security/request";
import { hhmmToMinutes } from "@/lib/utils";
import {
  blockedDateSchema,
  bookingUpdateSchema,
  loginSchema,
  passwordChangeSchema,
  packageSchema,
  quoteOptionSchema,
  quoteUpdateSchema,
  ruleSchema,
  settingsSchema,
} from "@/server/validation";

type Result = ActionResult;

const idSchema = z.string().trim().min(1).max(40);

function formToObject(form: FormData) {
  return Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
}

function invalid(e: z.ZodError): Result {
  return { ok: false, error: "Confira os campos destacados.", fieldErrors: z.flattenError(e).fieldErrors as Record<string, string[]> };
}

function failed(e: unknown, scope: string): Result {
  console.error(scope, e);
  return { ok: false, error: "Não foi possível salvar. Tente novamente." };
}

function refresh(...paths: string[]) {
  for (const p of ["/", "/orcamento", "/agendar", ...paths]) revalidatePath(p);
}

/* ───────────────────────────── autenticação ───────────────────────────── */

export async function loginAction(_prev: unknown, form: FormData): Promise<Result> {
  const parsed = loginSchema.safeParse(formToObject(form));
  if (!parsed.success) return { ok: false, error: "Informe e-mail e senha." };
  const { email, password } = parsed.data;

  const fp = await clientFingerprint();
  const allowed = (await rateLimit(`login:${fp}`, 8, 900)) && (await rateLimit(`login-email:${email}`, 10, 900));
  if (!allowed) return { ok: false, error: "Muitas tentativas. Aguarde 15 minutos e tente novamente." };
  const blocked = await humanCheckError({ stamp: form.get("stamp"), turnstile: form.get("turnstile") }, await clientIp());
  if (blocked) return { ok: false, error: blocked };

  const user = await db.adminUser.findUnique({ where: { email } });
  // compara mesmo quando o e-mail não existe, para não revelar quais contas existem
  const valid = await verifyPassword(user?.passwordHash ?? DUMMY_HASH, password);
  if (!user || !valid) return { ok: false, error: "E-mail ou senha incorretos." };

  await db.adminSession.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } });
  await createSession(user.id);
  redirect("/admin");
}

export async function changePasswordAction(_prev: unknown, form: FormData): Promise<Result> {
  const admin = await requireAdmin();
  const parsed = passwordChangeSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await rateLimit(`password-change:${admin.id}`, 5, 900))) {
    return { ok: false, error: "Muitas tentativas. Aguarde 15 minutos." };
  }
  const user = await db.adminUser.findUnique({ where: { id: admin.id } });
  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.current))) {
    return { ok: false, error: "Senha atual incorreta.", fieldErrors: { current: ["Senha atual incorreta"] } };
  }
  const passwordHash = await hashPassword(parsed.data.next);
  // troca a senha e derruba todas as sessões (inclusive em outros aparelhos); esta continua logada com uma nova
  await db.$transaction([
    db.adminUser.update({ where: { id: user.id }, data: { passwordHash } }),
    db.adminSession.deleteMany({ where: { userId: user.id } }),
  ]);
  await createSession(user.id);
  return { ok: true };
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────────────────────────── agendamentos ───────────────────────────── */

export async function updateBookingAction(_prev: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const id = idSchema.safeParse(form.get("id"));
  const parsed = bookingUpdateSchema.safeParse(formToObject(form));
  if (!id.success) return { ok: false, error: "Agendamento inválido." };
  if (!parsed.success) return invalid(parsed.error);
  try {
    await db.booking.update({ where: { id: id.data }, data: parsed.data });
  } catch (e) {
    // reativar um horário que já foi ocupado por outro cliente viola o índice único parcial
    if (e instanceof Error && "code" in e && e.code === "P2002") {
      return { ok: false, error: "Já existe outro agendamento ativo nesse horário." };
    }
    return failed(e, "updateBooking");
  }
  refresh("/admin", "/admin/agendamentos");
  return { ok: true };
}

/* ───────────────────────────── orçamentos ───────────────────────────── */

export async function updateQuoteAction(_prev: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const id = idSchema.safeParse(form.get("id"));
  const parsed = quoteUpdateSchema.safeParse(formToObject(form));
  if (!id.success) return { ok: false, error: "Orçamento inválido." };
  if (!parsed.success) return invalid(parsed.error);
  try {
    await db.quote.update({ where: { id: id.data }, data: parsed.data });
  } catch (e) {
    return failed(e, "updateQuote");
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orcamentos");
  return { ok: true };
}

/* ───────────────────────────── pacotes ───────────────────────────── */

export async function savePackageAction(_prev: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const id = form.get("id");
  const parsed = packageSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const { fromPrice, ...rest } = parsed.data;
  const data = { ...rest, fromPriceCents: fromPrice };
  try {
    if (typeof id === "string" && id) {
      await db.package.update({ where: { id: idSchema.parse(id) }, data });
    } else {
      await db.package.create({ data });
    }
  } catch (e) {
    return failed(e, "savePackage");
  }
  refresh("/admin/pacotes");
  return { ok: true };
}

export async function deletePackageAction(form: FormData) {
  await requireAdmin();
  const id = idSchema.parse(form.get("id"));
  await db.package.delete({ where: { id } });
  refresh("/admin/pacotes");
}

/* ───────────────────────────── preços do orçamento ───────────────────────────── */

export async function saveQuoteOptionAction(_prev: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const id = form.get("id");
  const parsed = quoteOptionSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const { price, ...rest } = parsed.data;
  const data = { ...rest, priceCents: price };
  try {
    if (typeof id === "string" && id) {
      await db.quoteOption.update({ where: { id: idSchema.parse(id) }, data });
    } else {
      await db.quoteOption.create({ data });
    }
  } catch (e) {
    return failed(e, "saveQuoteOption");
  }
  refresh("/admin/precos");
  return { ok: true };
}

export async function deleteQuoteOptionAction(form: FormData) {
  await requireAdmin();
  const id = idSchema.parse(form.get("id"));
  await db.quoteOption.delete({ where: { id } });
  refresh("/admin/precos");
}

export async function saveSettingsAction(_prev: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const { extraPagePrice, ...rest } = parsed.data;
  const data = { ...rest, extraPagePriceCents: extraPagePrice };
  try {
    await db.settings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  } catch (e) {
    return failed(e, "saveSettings");
  }
  refresh("/admin/agenda", "/admin/precos");
  return { ok: true };
}

/* ───────────────────────────── agenda ───────────────────────────── */

export async function addRuleAction(_prev: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = ruleSchema.safeParse(formToObject(form));
  if (!parsed.success) return { ok: false, error: "Horário inválido." };
  const startMinute = hhmmToMinutes(parsed.data.start);
  const endMinute = hhmmToMinutes(parsed.data.end);
  if (!(startMinute >= 0 && endMinute <= 1440 && startMinute < endMinute)) {
    return { ok: false, error: "O fim precisa ser depois do início." };
  }
  await db.availabilityRule.create({ data: { weekday: parsed.data.weekday, startMinute, endMinute } });
  refresh("/admin/agenda");
  return { ok: true };
}

export async function deleteRuleAction(form: FormData) {
  await requireAdmin();
  await db.availabilityRule.delete({ where: { id: idSchema.parse(form.get("id")) } });
  refresh("/admin/agenda");
}

export async function addBlockedDateAction(_prev: unknown, form: FormData): Promise<Result> {
  await requireAdmin();
  const parsed = blockedDateSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  await db.blockedDate.upsert({ where: { date: parsed.data.date }, create: parsed.data, update: { reason: parsed.data.reason } });
  refresh("/admin/agenda");
  return { ok: true };
}

export async function deleteBlockedDateAction(form: FormData) {
  await requireAdmin();
  await db.blockedDate.delete({ where: { id: idSchema.parse(form.get("id")) } });
  refresh("/admin/agenda");
}
