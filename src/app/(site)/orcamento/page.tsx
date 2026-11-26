import type { Metadata } from "next";
import { Aurora } from "@/components/site/chrome";
import { QuoteBuilder } from "@/components/quote/quote-builder";
import { issueFormStamp } from "@/server/security/human";
import { getQuoteCatalog } from "@/server/services/catalog";

export const metadata: Metadata = {
  title: "Monte seu orçamento",
  description: "Escolha o tipo de site, as funcionalidades e o prazo. Veja o preço e a data de entrega na hora.",
};

// dinâmica: cada visita recebe um carimbo novo para a trava anti-robô
export const dynamic = "force-dynamic";

export default async function QuotePage() {
  const { options, pricing } = await getQuoteCatalog();
  return (
    <div className="relative">
      <div className="relative h-0">
        <Aurora className="h-[36rem] opacity-60" />
      </div>
      <div className="container-x relative pt-32 pb-24 md:pt-40">
        <header className="max-w-2xl">
          <p className="eyebrow">Orçamento interativo</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-[-0.04em] text-balance md:text-6xl">
            Monte o seu site, <span className="font-serif font-normal italic text-gradient">veja o preço.</span>
          </h1>
          <p className="mt-5 text-lg text-muted">Quatro perguntas rápidas. O valor e o prazo se atualizam enquanto você escolhe.</p>
        </header>
        <div className="mt-14">
          <QuoteBuilder options={options} pricing={pricing} stamp={issueFormStamp()} />
        </div>
      </div>
    </div>
  );
}
