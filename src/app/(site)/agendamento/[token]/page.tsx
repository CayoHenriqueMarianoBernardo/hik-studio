import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarPlus, CheckCircle2, Clock, Download, MessageCircle, Video, XCircle } from "lucide-react";
import { Aurora } from "@/components/site/chrome";
import { Badge, ButtonLink, buttonClass } from "@/components/ui";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatLongDate, formatTime, whatsappLink } from "@/lib/utils";
import { getBookingByToken } from "@/server/services/bookings";
import { getSettings } from "@/server/services/catalog";
import { CancelForm } from "./cancel-form";

export const metadata: Metadata = { title: "Seu agendamento", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const STATUS = {
  PENDING: { label: "Recebido", tone: "blue" as const },
  CONFIRMED: { label: "Confirmado", tone: "green" as const },
  DONE: { label: "Concluído", tone: "neutral" as const },
  CANCELLED: { label: "Cancelado", tone: "pink" as const },
  NO_SHOW: { label: "Não compareceu", tone: "orange" as const },
};

export default async function BookingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [b, settings] = await Promise.all([getBookingByToken(token), getSettings()]);
  if (!b) notFound();
  const cancelled = b.status === "CANCELLED";
  const { upcoming } = b;
  const firstName = b.name.split(" ")[0];
  const wa = whatsappLink(settings.whatsapp, `Olá! Sou ${b.name}, agendei uma conversa para ${formatLongDate(b.startsAt)} às ${formatTime(b.startsAt)}.`);

  return (
    <div className="relative overflow-hidden">
      <Aurora className="opacity-50" />
      <div className="container-x relative max-w-2xl pt-32 pb-24 text-center md:pt-40">
        <div className={`mx-auto grid size-16 place-items-center rounded-full ${cancelled ? "bg-pink/15 text-pink" : "bg-green/15 text-green"}`}>
          {cancelled ? <XCircle className="size-8" /> : <CheckCircle2 className="size-8" />}
        </div>
        <h1 className="mt-6 text-4xl font-semibold tracking-[-0.04em] text-balance md:text-5xl">
          {cancelled ? (
            "Agendamento cancelado."
          ) : (
            <>
              Tudo certo, {firstName}! <span className="font-serif font-normal italic text-gradient">Até lá.</span>
            </>
          )}
        </h1>
        <p className="mt-4 text-muted">
          {cancelled ? "Se quiser, é só escolher outro horário." : "Guarde este link para ver os detalhes, adicionar à agenda ou cancelar."}
        </p>

        <div className="glass mt-10 rounded-3xl p-7 text-left md:p-9">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted">Conversa sobre o seu site</p>
              <p className="mt-1 text-2xl font-semibold first-letter:uppercase">{formatLongDate(b.startsAt)}</p>
              <p className="mt-0.5 text-3xl font-semibold tabular-nums text-gradient">
                {formatTime(b.startsAt)} – {formatTime(b.endsAt)}
              </p>
            </div>
            <Badge tone={STATUS[b.status].tone}>{STATUS[b.status].label}</Badge>
          </div>
          <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-sm text-muted">
            <li className="flex items-center gap-2.5">
              <Clock className="size-4" /> Horário de Brasília
            </li>
            <li className="flex items-center gap-2.5">
              <Video className="size-4" />
              {b.meetingUrl ? (
                <a href={b.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-fg underline underline-offset-4">
                  Entrar na reunião
                </a>
              ) : (
                "O link da reunião chega pelo WhatsApp antes do horário."
              )}
            </li>
          </ul>
          {upcoming && (
            <div className="mt-7 flex flex-wrap gap-2.5">
              <a
                href={googleCalendarUrl(b.startsAt, b.endsAt, "Conversa gratuita sobre o seu site com o Cayo (H.I.K).")}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("primary", "md")}
              >
                <CalendarPlus /> Google Agenda
              </a>
              <a href={`/agendamento/${token}/convite.ics`} className={buttonClass("glass", "md")}>
                <Download /> Arquivo .ics
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className={buttonClass("glass", "md")}>
                <MessageCircle /> WhatsApp
              </a>
            </div>
          )}
        </div>

        <div className="mt-8">
          {upcoming ? <CancelForm token={token} /> : cancelled && <ButtonLink href="/agendar">Escolher outro horário</ButtonLink>}
        </div>
      </div>
    </div>
  );
}
