"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { DomainError, type ActionResult } from "@/server/errors";
import { rateLimit } from "@/server/security/rate-limit";
import { humanCheckError } from "@/server/security/human";
import { clientFingerprint, clientIp } from "@/server/security/request";
import { cancelBookingByToken, createBooking, getAvailableSlots } from "@/server/services/bookings";
import { createQuote } from "@/server/services/quotes";
import { bookingSchema, quoteContactSchema, quoteSelectionSchema } from "@/server/validation";

function fail(e: unknown, scope: string): { ok: false; error: string } {
  if (e instanceof DomainError) return { ok: false, error: e.message };
  console.error(scope, e);
  return { ok: false, error: "Algo deu errado. Tente novamente em instantes." };
}

const fieldErrors = (e: z.ZodError) => z.flattenError(e).fieldErrors as Record<string, string[] | undefined>;

export async function saveQuoteAction(input: unknown): Promise<ActionResult<{ token: string }>> {
  const raw = (input ?? {}) as Record<string, unknown>;
  const sel = quoteSelectionSchema.safeParse(raw.selection);
  if (!sel.success) return { ok: false, error: "Escolha o tipo de site e o prazo para gerar o orçamento." };
  const contact = quoteContactSchema.safeParse(raw.contact);
  if (!contact.success) return { ok: false, error: "Confira seus dados.", fieldErrors: fieldErrors(contact.error) };

  const fp = await clientFingerprint();
  if (!(await rateLimit(`quote:${fp}`, 10, 3600))) {
    return { ok: false, error: "Você gerou muitos orçamentos agora. Tente de novo em uma hora." };
  }
  const human = (raw.human ?? {}) as Record<string, unknown>;
  const blocked = await humanCheckError({ stamp: human.stamp, turnstile: human.turnstile, honeypot: human.website }, await clientIp());
  if (blocked) return { ok: false, error: blocked };
  try {
    const token = await createQuote(sel.data, contact.data);
    return { ok: true, data: { token } };
  } catch (e) {
    return fail(e, "saveQuote");
  }
}

export async function refreshSlotsAction() {
  return getAvailableSlots();
}

export async function bookAction(_prev: unknown, form: FormData): Promise<ActionResult> {
  const parsed = bookingSchema.safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) return { ok: false, error: "Confira os campos destacados.", fieldErrors: fieldErrors(parsed.error) };

  const fp = await clientFingerprint();
  if (!(await rateLimit(`book:${fp}`, 5, 3600))) {
    return { ok: false, error: "Muitos agendamentos seguidos. Tente de novo mais tarde ou chame no WhatsApp." };
  }
  const blocked = await humanCheckError({ stamp: form.get("stamp"), turnstile: form.get("turnstile") }, await clientIp());
  if (blocked) return { ok: false, error: blocked };
  let token: string;
  try {
    token = await createBooking(parsed.data);
  } catch (e) {
    return fail(e, "book");
  }
  redirect(`/agendamento/${token}`);
}

export async function cancelBookingAction(_prev: unknown, form: FormData): Promise<ActionResult> {
  const token = String(form.get("token") ?? "");
  const fp = await clientFingerprint();
  if (!(await rateLimit(`cancel:${fp}`, 10, 3600))) return { ok: false, error: "Tente novamente mais tarde." };
  try {
    await cancelBookingByToken(token);
  } catch (e) {
    return fail(e, "cancelBooking");
  }
  redirect(`/agendamento/${token}`);
}
