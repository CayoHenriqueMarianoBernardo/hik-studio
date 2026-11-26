import Link from "next/link";
import { Building2, Mail, MessageCircle, Phone } from "lucide-react";
import { updateBookingAction } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/admin-form";
import { BOOKING_STATUS, Card, Empty, PageHeader, StatusBadge } from "@/components/admin/ui";
import { Field, Input, Select, Textarea } from "@/components/ui";
import { cn, formatBRL, formatDateTime, formatLongDate, formatTime, whatsappLink } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";

const TABS = [
  { key: "proximos", label: "Próximos" },
  { key: "passados", label: "Passados" },
  { key: "cancelados", label: "Cancelados" },
] as const;

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ aba?: string }> }) {
  await requireAdmin();
  const { aba = "proximos" } = await searchParams;
  const now = new Date();
  const where =
    aba === "passados"
      ? { startsAt: { lt: now }, status: { not: "CANCELLED" as const } }
      : aba === "cancelados"
        ? { status: "CANCELLED" as const }
        : { startsAt: { gte: now }, status: { in: ["PENDING" as const, "CONFIRMED" as const] } };

  const bookings = await db.booking.findMany({
    where,
    orderBy: { startsAt: aba === "proximos" ? "asc" : "desc" },
    take: 100,
    include: { quote: { select: { minCents: true, maxCents: true, snapshot: true } } },
  });

  return (
    <>
      <PageHeader title="Agendamentos" sub="Confirme, mande o link da reunião e registre o que foi conversado." />
      <div className="mb-6 flex gap-1 rounded-full border border-line p-1 text-sm w-fit">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/agendamentos?aba=${t.key}`}
            className={cn("rounded-full px-4 py-1.5", aba === t.key ? "bg-white/[0.08] text-fg" : "text-muted hover:text-fg")}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {bookings.length === 0 ? (
        <Empty>Nada por aqui.</Empty>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const snapshot = b.quote?.snapshot as { base?: string; addons?: string[] } | undefined;
            const msg = `Olá, ${b.name.split(" ")[0]}! Aqui é o Cayo, da H.I.K. Nossa conversa está marcada para ${formatLongDate(b.startsAt)} às ${formatTime(b.startsAt)}.${b.meetingUrl ? ` Link: ${b.meetingUrl}` : ""}`;
            return (
              <Card key={b.id}>
                <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-lg font-semibold first-letter:uppercase">
                        {formatLongDate(b.startsAt)} · {formatTime(b.startsAt)}
                      </p>
                      <StatusBadge map={BOOKING_STATUS} status={b.status} />
                    </div>
                    <p className="mt-3 text-xl font-medium">{b.name}</p>
                    <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                      <li className="flex items-center gap-1.5">
                        <Mail className="size-3.5" />
                        <a href={`mailto:${b.email}`} className="hover:text-fg">{b.email}</a>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Phone className="size-3.5" /> {b.whatsapp}
                      </li>
                      {b.company && (
                        <li className="flex items-center gap-1.5">
                          <Building2 className="size-3.5" /> {b.company}
                        </li>
                      )}
                    </ul>
                    {b.projectType && <p className="mt-4 text-sm"><span className="text-faint">Projeto:</span> {b.projectType}</p>}
                    {b.message && <p className="mt-2 rounded-xl bg-white/[0.03] p-3 text-sm whitespace-pre-wrap text-fg/90">{b.message}</p>}
                    {b.quote && (
                      <p className="mt-3 rounded-xl border border-purple/25 bg-purple/[0.07] p-3 text-sm">
                        <span className="text-faint">Orçamento:</span> {snapshot?.base}
                        {snapshot?.addons?.length ? ` + ${snapshot.addons.join(", ")}` : ""} ·{" "}
                        <span className="font-medium">{formatBRL(b.quote.minCents)} – {formatBRL(b.quote.maxCents)}</span>
                      </p>
                    )}
                    <a
                      href={whatsappLink(b.whatsapp.length <= 11 ? `55${b.whatsapp}` : b.whatsapp, msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-green/15 px-4 py-2 text-sm text-green hover:bg-green/25"
                    >
                      <MessageCircle className="size-4" /> Mandar mensagem
                    </a>
                    <p className="mt-3 text-xs text-faint">Agendado em {formatDateTime(b.createdAt)}</p>
                  </div>
                  <AdminForm action={updateBookingAction} compact className="rounded-xl border border-line p-4">
                    <input type="hidden" name="id" value={b.id} />
                    <Field label="Status" name={`status-${b.id}`}>
                      <Select id={`status-${b.id}`} name="status" defaultValue={b.status} className="h-10">
                        {Object.entries(BOOKING_STATUS).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Link da reunião" name={`meet-${b.id}`}>
                      <Input id={`meet-${b.id}`} name="meetingUrl" type="url" defaultValue={b.meetingUrl} placeholder="https://meet.google.com/…" className="h-10" />
                    </Field>
                    <Field label="Anotações (só você vê)" name={`notes-${b.id}`}>
                      <Textarea id={`notes-${b.id}`} name="adminNotes" defaultValue={b.adminNotes} rows={3} className="min-h-20" />
                    </Field>
                  </AdminForm>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
