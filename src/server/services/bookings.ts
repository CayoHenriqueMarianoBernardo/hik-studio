import "server-only";
import { after } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { buildSlots } from "@/lib/slots";
import { formatLongDate, formatTime } from "@/lib/utils";
import { db } from "../db";
import { notifyAdmins } from "../push";
import { DomainError } from "../errors";
import { randomToken, sha256 } from "../security/tokens";
import { bookingSchema } from "../validation";
import { getSettings } from "./catalog";
import { getQuoteByToken } from "./quotes";

const ACTIVE = ["PENDING", "CONFIRMED"] as const;

export async function getAvailableSlots(now = new Date()) {
  const s = await getSettings();
  const horizon = new Date(now.getTime() + (s.maxDaysAhead + 2) * 864e5);
  const [rules, blocked, taken] = await Promise.all([
    db.availabilityRule.findMany(),
    db.blockedDate.findMany({ select: { date: true } }),
    db.booking.findMany({
      where: { status: { in: [...ACTIVE] }, endsAt: { gt: now }, startsAt: { lt: horizon } },
      select: { startsAt: true, endsAt: true },
    }),
  ]);
  return {
    meetingMinutes: s.meetingMinutes,
    days: buildSlots(
      rules,
      new Set(blocked.map((b) => b.date)),
      taken.map((t) => ({ start: t.startsAt.getTime(), end: t.endsAt.getTime() })),
      s,
      now,
    ),
  };
}

export async function createBooking(input: z.infer<typeof bookingSchema>) {
  const startsAt = new Date(input.startsAt);
  const { meetingMinutes, days } = await getAvailableSlots();
  const iso = startsAt.toISOString();
  // o horário precisa ser um dos oferecidos agora (regras, bloqueios, antecedência e conflitos)
  if (!days.some((d) => d.slots.includes(iso))) {
    throw new DomainError("SLOT_UNAVAILABLE", "Esse horário acabou de ficar indisponível. Escolha outro, por favor.");
  }
  const endsAt = new Date(startsAt.getTime() + meetingMinutes * 6e4);
  const quote = input.quoteToken ? await getQuoteByToken(input.quoteToken) : null;
  const token = randomToken(18);

  try {
    await db.$transaction(
      async (tx) => {
        const clash = await tx.booking.count({
          where: { status: { in: [...ACTIVE] }, startsAt: { lt: endsAt }, endsAt: { gt: startsAt } },
        });
        if (clash) throw new DomainError("SLOT_UNAVAILABLE", "Esse horário acabou de ser reservado. Escolha outro, por favor.");
        await tx.booking.create({
          data: {
            tokenHash: sha256(token),
            startsAt,
            endsAt,
            name: input.name,
            email: input.email,
            whatsapp: input.whatsapp,
            company: input.company,
            projectType: input.projectType || (quote?.snapshot.base ?? ""),
            message: input.message,
            quoteId: quote?.id ?? null,
          },
        });
      },
      { isolationLevel: "Serializable" },
    );
  } catch (e) {
    // índice único parcial (um agendamento ativo por horário) ou conflito de serialização
    if (e instanceof Prisma.PrismaClientKnownRequestError && (e.code === "P2002" || e.code === "P2034")) {
      throw new DomainError("SLOT_UNAVAILABLE", "Esse horário acabou de ser reservado. Escolha outro, por favor.");
    }
    throw e;
  }
  after(() =>
    notifyAdmins({
      title: "Nova conversa agendada 📅",
      body: `${input.name} · ${formatLongDate(startsAt)} às ${formatTime(startsAt)}`,
      url: "/admin/agendamentos",
      tag: "booking",
    }),
  );
  return token;
}

export async function getBookingByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(token)) return null;
  const b = await db.booking.findUnique({ where: { tokenHash: sha256(token) } });
  if (!b) return null;
  const active = (ACTIVE as readonly string[]).includes(b.status);
  return { ...b, active, upcoming: active && b.startsAt.getTime() > Date.now() };
}

export async function cancelBookingByToken(token: string) {
  const b = await getBookingByToken(token);
  if (!b) throw new DomainError("NOT_FOUND", "Agendamento não encontrado.");
  if (!ACTIVE.includes(b.status as (typeof ACTIVE)[number])) {
    throw new DomainError("NOT_ACTIVE", "Este agendamento já não está ativo.");
  }
  if (b.startsAt.getTime() < Date.now()) throw new DomainError("PAST", "Este horário já passou.");
  await db.booking.update({ where: { id: b.id }, data: { status: "CANCELLED" } });
  after(() =>
    notifyAdmins({
      title: "Conversa cancelada",
      body: `${b.name} cancelou ${formatLongDate(b.startsAt)} às ${formatTime(b.startsAt)}`,
      url: "/admin/agendamentos?aba=cancelados",
      tag: "booking-cancel",
    }),
  );
}
