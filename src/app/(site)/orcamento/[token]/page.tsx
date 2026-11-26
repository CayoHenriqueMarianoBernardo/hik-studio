import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarCheck, Check, Clock, MessageCircle, Sparkles } from "lucide-react";
import { Aurora } from "@/components/site/chrome";
import { ButtonLink, buttonClass } from "@/components/ui";
import { describeDays } from "@/lib/quote";
import { formatBRL, formatDateTime, whatsappLink } from "@/lib/utils";
import { getSettings } from "@/server/services/catalog";
import { getQuoteByToken } from "@/server/services/quotes";

export const metadata: Metadata = { title: "Seu orçamento", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function QuoteResultPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [quote, settings] = await Promise.all([getQuoteByToken(token), getSettings()]);
  if (!quote) notFound();
  const s = quote.snapshot;
  const firstName = quote.name.split(" ")[0];
  const wa = whatsappLink(
    settings.whatsapp,
    `Olá! Sou ${quote.name} e fiz um orçamento no site: ${s.base}, ${formatBRL(quote.minCents)} a ${formatBRL(quote.maxCents)}. Quero conversar!`,
  );

  return (
    <div className="relative overflow-hidden">
      <Aurora className="opacity-60" />
      <div className="container-x relative max-w-3xl pt-32 pb-24 md:pt-40">
        <p className="eyebrow flex items-center gap-2">
          <Sparkles className="size-3.5 text-purple" /> Orçamento gerado em {formatDateTime(quote.createdAt)}
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-balance md:text-5xl">
          {firstName}, aqui está o <span className="font-serif font-normal italic text-gradient">seu orçamento.</span>
        </h1>
        <p className="mt-4 text-muted">Guarde este link: ele é só seu e mostra exatamente o que você escolheu.</p>

        <div className="ring-gradient mt-10 overflow-hidden rounded-3xl bg-bg-2/90">
          <div className="grid gap-6 border-b border-line p-7 sm:grid-cols-[1.4fr_1fr] md:p-9">
            <div>
              <p className="text-sm text-muted">Investimento estimado</p>
              <p className="mt-1 text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                <span className="whitespace-nowrap">{formatBRL(quote.minCents)}</span> <span className="text-muted">–</span>{" "}
                <span className="whitespace-nowrap">{formatBRL(quote.maxCents)}</span>
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm text-muted">Prazo estimado</p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-semibold sm:justify-end">
                <Clock className="size-5 text-teal" /> {describeDays(quote.days)}
              </p>
            </div>
          </div>
          <div className="p-7 md:p-9">
            <p className="eyebrow mb-5">O que está incluso</p>
            <ul className="space-y-3">
              {s.lines.map((l) => (
                <li key={l.label} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-3">
                    <Check className="size-4 text-green" /> {l.label}
                  </span>
                  <span className="text-muted tabular-nums">{formatBRL(l.cents)}</span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-4 border-t border-line pt-3">
                <span className="text-muted">Prazo: {s.urgency}</span>
                <span className="text-muted">{s.urgencyPercent === 0 ? "sem ajuste" : `${s.urgencyPercent > 0 ? "+" : ""}${s.urgencyPercent}%`}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="glass mt-8 rounded-3xl p-7 md:p-9">
          <h2 className="text-xl font-semibold">Próximo passo</h2>
          <p className="mt-2 text-muted">
            Agende uma conversa gratuita de {settings.meetingMinutes} minutos. Eu já vou chegar sabendo o que você escolheu.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={`/agendar?orcamento=${encodeURIComponent(token)}`} size="lg">
              <CalendarCheck /> Agendar conversa
            </ButtonLink>
            <a href={wa} target="_blank" rel="noopener noreferrer" className={buttonClass("glass", "lg")}>
              <MessageCircle /> Falar no WhatsApp
            </a>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-faint">
          Estimativa sem compromisso, baseada nas opções escolhidas. O valor final é fechado depois da conversa.
        </p>
      </div>
    </div>
  );
}
