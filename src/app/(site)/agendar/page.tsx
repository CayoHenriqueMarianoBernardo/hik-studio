import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Scheduler } from "@/components/booking/scheduler";
import { Aurora } from "@/components/site/chrome";
import { formatBRL } from "@/lib/utils";
import { issueFormStamp } from "@/server/security/human";
import { getAvailableSlots } from "@/server/services/bookings";
import { getQuoteByToken } from "@/server/services/quotes";

export const metadata: Metadata = {
  title: "Agendar conversa",
  description: "Escolha um horário para uma conversa gratuita de 30 minutos sobre o seu site.",
};
export const dynamic = "force-dynamic";

export default async function SchedulePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const quoteToken = typeof sp.orcamento === "string" ? sp.orcamento.slice(0, 100) : "";
  const pacote = typeof sp.pacote === "string" ? sp.pacote.slice(0, 60) : "";
  const [{ days, meetingMinutes }, quote] = await Promise.all([getAvailableSlots(), quoteToken ? getQuoteByToken(quoteToken) : null]);

  return (
    <div className="relative overflow-hidden">
      <Aurora className="opacity-60" />
      <div className="container-x relative pt-32 pb-24 md:pt-40">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <header>
            <p className="eyebrow">Conversa gratuita</p>
            <h1 className="mt-4 text-5xl font-semibold tracking-[-0.04em] text-balance md:text-6xl">
              Vamos falar do <span className="font-serif font-normal italic text-gradient">seu site.</span>
            </h1>
            <p className="mt-5 text-lg text-muted">
              {meetingMinutes} minutos, online, sem compromisso. Você conta a ideia, eu mostro o caminho e o que dá para fazer com o seu orçamento.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {["Entender seu negócio e seus objetivos", "Tirar dúvidas sobre prazo, preço e tecnologia", "Sair com um plano claro do que fazer"].map((t) => (
                <li key={t} className="flex gap-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-green" /> <span className="text-fg/90">{t}</span>
                </li>
              ))}
            </ul>
          </header>
          <Scheduler
            initial={days}
            meetingMinutes={meetingMinutes}
            quoteToken={quote ? quoteToken : ""}
            quoteLabel={quote ? `${quote.snapshot.base} · ${formatBRL(quote.minCents)} – ${formatBRL(quote.maxCents)}` : null}
            defaultProjectType={quote?.snapshot.base ?? pacote}
            stamp={issueFormStamp()}
          />
        </div>
      </div>
    </div>
  );
}
