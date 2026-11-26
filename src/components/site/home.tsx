import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarCheck,
  Check,
  Code2,
  Gauge,
  Globe,
  Lock,
  MessageCircle,
  MousePointerClick,
  PartyPopper,
  Plus,
  Rocket,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Ticket,
} from "lucide-react";
import type { Package } from "@/generated/prisma/client";
import { formatBRL } from "@/lib/utils";
import { describeDays } from "@/lib/quote";
import { ButtonLink } from "../ui";
import { Aurora } from "./chrome";
import { HeroVisual } from "./hero-visual";
import { Reveal } from "./reveal";

function SectionHead({ eyebrow, title, accent, sub }: { eyebrow: string; title: string; accent?: string; sub?: string }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-balance md:text-5xl">
        {title} {accent && <span className="font-serif font-normal italic text-gradient">{accent}</span>}
      </h2>
      {sub && <p className="mt-5 text-lg text-pretty text-muted">{sub}</p>}
    </Reveal>
  );
}

/* ───────────────────────────── hero ───────────────────────────── */

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-28">
      <Aurora />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="rise">
            <Link
              href="/agendar"
              className="glass inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-2 text-sm text-muted transition-colors hover:text-fg"
            >
              <span className="relative flex size-2.5 items-center justify-center">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-green opacity-60" />
                <span className="relative size-2 rounded-full bg-green" />
              </span>
              Agenda aberta para novos projetos
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="rise" style={{ "--d": "0.08s" } as React.CSSProperties}>
            <h1 className="mt-7 text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance">
              Seu negócio merece um site{" "}
              <span className="font-serif font-normal tracking-[-0.02em] italic text-gradient">à altura.</span>
            </h1>
          </div>
          <div className="rise" style={{ "--d": "0.16s" } as React.CSSProperties}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-pretty text-muted md:text-xl">
              Crio sites e sistemas sob medida, rápidos, bonitos e seguros de verdade. Monte seu orçamento em 1 minuto e
              agende uma conversa gratuita.
            </p>
          </div>
          <div className="rise" style={{ "--d": "0.24s" } as React.CSSProperties}>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/orcamento" size="lg">
                <Sparkles /> Montar meu orçamento
              </ButtonLink>
              <ButtonLink href="/agendar" variant="glass" size="lg">
                Agendar conversa <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" />
              </ButtonLink>
            </div>
          </div>
          <div className="rise" style={{ "--d": "0.32s" } as React.CSSProperties}>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
              {[
                ["100%", "sob medida"],
                ["< 1s", "carregamento"],
                ["30 dias", "de suporte"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-2xl font-semibold tracking-tight">{v}</dd>
                  <dd className="mt-0.5 text-xs text-faint">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}

/* ───────────────────────────── faixa ───────────────────────────── */

const MARQUEE = ["Landing pages", "Sites institucionais", "Painel administrativo", "Agendamento online", "Lojas virtuais", "Sites para eventos", "Venda de ingressos", "Área de clientes", "SEO técnico", "Segurança"];

export function Marquee() {
  return (
    <div className="relative overflow-hidden border-y border-line bg-bg-2/50 py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="flex w-max animate-marquee gap-10">
        {[...MARQUEE, ...MARQUEE].map((m, i) => (
          <span key={i} className="flex items-center gap-10 font-mono text-sm tracking-wide whitespace-nowrap text-muted">
            {m} <Plus className="size-3 text-purple" aria-hidden />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────────── serviços (bento) ───────────────────────────── */

export function Services() {
  return (
    <section id="servicos" className="container-x scroll-mt-24 py-24 md:py-32">
      <SectionHead
        eyebrow="Serviços"
        title="Do primeiro rabisco ao"
        accent="site no ar."
        sub="Cuido de tudo: design, código, publicação e segurança. Você só aprova."
      />
      <div className="mt-16 grid gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4">
          <article className="glass group relative h-full overflow-hidden rounded-3xl p-8">
            <div className="absolute -right-20 -bottom-24 size-72 rounded-full bg-blue/20 blur-3xl transition-opacity group-hover:opacity-150" />
            <Globe className="size-6 text-blue" />
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">Sites institucionais e landing pages</h3>
            <p className="mt-3 max-w-md text-muted">
              Design exclusivo, pensado para transformar visita em cliente. Nada de template genérico.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Design sob medida", "Otimizado para o Google", "Botão de WhatsApp", "Analytics"].map((t) => (
                <span key={t} className="rounded-full border border-line bg-white/[0.03] px-3 py-1 text-xs text-muted">
                  {t}
                </span>
              ))}
            </div>
          </article>
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.08}>
          <article className="glass relative h-full overflow-hidden rounded-3xl p-8">
            <SlidersHorizontal className="size-6 text-purple" />
            <h3 className="mt-6 text-xl font-semibold tracking-tight">Painel administrativo</h3>
            <p className="mt-3 text-muted">Você edita textos, fotos e preços sem depender de ninguém.</p>
          </article>
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.04}>
          <article className="glass relative h-full overflow-hidden rounded-3xl p-8">
            <CalendarCheck className="size-6 text-green" />
            <h3 className="mt-6 text-xl font-semibold tracking-tight">Agendamentos e reservas</h3>
            <p className="mt-3 text-muted">Clientes marcam horário sozinhos, sem troca de mensagens.</p>
          </article>
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.08}>
          <article className="glass relative h-full overflow-hidden rounded-3xl p-8">
            <div className="flex gap-2">
              <PartyPopper className="size-6 text-pink" />
              <Ticket className="size-6 text-orange" />
            </div>
            <h3 className="mt-6 text-xl font-semibold tracking-tight">Eventos e ingressos</h3>
            <p className="mt-3 text-muted">Convites, confirmação de presença, lotes, cupons e check-in.</p>
          </article>
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.12}>
          <article className="glass relative h-full overflow-hidden rounded-3xl p-8">
            <Smartphone className="size-6 text-teal" />
            <h3 className="mt-6 text-xl font-semibold tracking-tight">Feito para o celular</h3>
            <p className="mt-3 text-muted">A maioria dos seus clientes chega pelo telefone. O site nasce pensado para eles.</p>
          </article>
        </Reveal>
        <Reveal className="md:col-span-6" delay={0.04}>
          <article className="glass relative grid gap-8 overflow-hidden rounded-3xl p-8 md:grid-cols-[1fr_1.2fr] md:items-center md:p-10">
            <div className="absolute -top-24 left-1/3 size-72 rounded-full bg-purple/15 blur-3xl" />
            <div className="relative">
              <ShieldCheck className="size-6 text-green" />
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">Segurança de verdade, não só cadeado no navegador</h3>
              <p className="mt-3 text-muted">
                Estudo cibersegurança e aplico em cada projeto: o que protege você e os dados dos seus clientes.
              </p>
            </div>
            <ul className="relative grid gap-3 sm:grid-cols-2">
              {[
                [Lock, "Senhas com hash Argon2"],
                [ShieldCheck, "Proteção contra OWASP Top 10"],
                [Gauge, "Limite de tentativas de login"],
                [Code2, "Dados validados no servidor"],
                [Bot, "Barreira contra robôs e spam"],
                [Check, "Boas práticas da LGPD"],
              ].map(([Icon, label]) => {
                const I = Icon as typeof Lock;
                return (
                  <li key={label as string} className="flex items-center gap-3 rounded-2xl border border-line bg-white/[0.02] px-4 py-3 text-sm">
                    <I className="size-4 shrink-0 text-green" /> {label as string}
                  </li>
                );
              })}
            </ul>
          </article>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── chamada do orçamento ───────────────────────────── */

export function QuoteTeaser() {
  return (
    <section className="container-x py-8">
      <Reveal>
        <div className="ring-gradient relative overflow-hidden rounded-[2rem] bg-bg-2 p-8 md:p-14">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(191_90_242/0.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgb(10_132_255/0.2),transparent_50%)]" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <MousePointerClick className="size-3.5 text-purple" /> Orçamento interativo
              </p>
              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-balance md:text-5xl">
                Quanto custa o seu site?{" "}
                <span className="font-serif font-normal italic text-gradient">Descubra agora.</span>
              </h2>
              <p className="mt-5 max-w-lg text-lg text-muted">
                Escolha o tipo de site, as funcionalidades e o prazo. O preço e a data de entrega aparecem na hora,
                sem formulário chato e sem esperar resposta.
              </p>
              <ButtonLink href="/orcamento" size="lg" className="mt-8">
                Montar orçamento <ArrowRight />
              </ButtonLink>
            </div>
            <div aria-hidden className="glass space-y-3 rounded-3xl bg-bg/60 p-5">
              {[
                [Rocket, "Landing page", true],
                [SlidersHorizontal, "Painel administrativo", true],
                [CalendarCheck, "Agendamento online", true],
                [MessageCircle, "Integração com WhatsApp", false],
              ].map(([Icon, label, on]) => {
                const I = Icon as typeof Rocket;
                return (
                  <div
                    key={label as string}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition-colors ${on ? "border-purple/40 bg-purple/10" : "border-line bg-white/[0.02] text-muted"}`}
                  >
                    <I className="size-4" />
                    <span className="flex-1">{label as string}</span>
                    <span className={`grid size-5 place-items-center rounded-full ${on ? "bg-purple text-white" : "border border-line-strong"}`}>
                      {on ? <Check className="size-3" /> : null}
                    </span>
                  </div>
                );
              })}
              <div className="flex items-end justify-between border-t border-line pt-4">
                <span className="text-xs text-muted">Estimativa</span>
                <span className="text-2xl font-semibold tracking-tight">R$ 2.800</span>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────────── pacotes ───────────────────────────── */

export function Packages({ packages }: { packages: Package[] }) {
  if (!packages.length) return null;
  return (
    <section id="pacotes" className="container-x scroll-mt-24 py-24 md:py-32">
      <SectionHead eyebrow="Pacotes" title="Escolha um ponto de partida," accent="a gente ajusta o resto." sub="Valores iniciais. O preço final depende do que o seu projeto precisa." />
      <div className="mt-16 grid items-stretch gap-5 lg:grid-cols-3">
        {packages.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.08} className="h-full">
            <article
              className={`relative flex h-full flex-col rounded-3xl p-8 ${p.highlighted ? "ring-gradient bg-gradient-to-b from-purple/[0.12] to-bg-2 shadow-[0_30px_80px_-30px_rgb(191_90_242/0.5)]" : "glass"}`}
            >
              {p.highlighted && (
                <span className="absolute -top-3 left-8 rounded-full bg-gradient-to-r from-blue via-purple to-pink px-3 py-1 text-xs font-semibold text-white">
                  Mais escolhido
                </span>
              )}
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className="mt-1.5 text-sm text-muted">{p.tagline}</p>
              <p className="mt-8 text-sm text-faint">a partir de</p>
              <p className="text-5xl font-semibold tracking-[-0.04em]">{formatBRL(p.fromPriceCents)}</p>
              <p className="mt-2 text-sm text-muted">entrega em ~{describeDays(p.deliveryDays)}</p>
              <ul className="mt-8 flex-1 space-y-3 border-t border-line pt-8">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm">
                    <Check className={`mt-0.5 size-4 shrink-0 ${p.highlighted ? "text-purple" : "text-green"}`} />
                    <span className="text-fg/90">{f}</span>
                  </li>
                ))}
              </ul>
              <ButtonLink
                href={`/agendar?pacote=${encodeURIComponent(p.name)}`}
                variant={p.highlighted ? "primary" : "glass"}
                className="mt-10 w-full"
              >
                Quero esse <ArrowRight />
              </ButtonLink>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <p className="mt-10 text-center text-sm text-muted">
          Precisa de algo diferente?{" "}
          <Link href="/orcamento" className="text-fg underline decoration-purple/60 underline-offset-4 hover:decoration-purple">
            Monte um orçamento personalizado
          </Link>
          .
        </p>
      </Reveal>
    </section>
  );
}

/* ───────────────────────────── projetos ───────────────────────────── */

const PROJECTS = [
  {
    name: "Nosso Dia",
    kind: "Site de casamento · em produção",
    desc: "Convites individuais com envelope digital, confirmação de presença, lista de presentes com reserva em tempo real e painel para os noivos.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Playwright"],
    href: "https://github.com/CayoHenriqueMarianoBernardo/site-casamento",
    cta: "Ver código",
    glow: "from-[#7a2e3a]/50 via-[#c9a27a]/20",
    art: "wedding" as const,
  },
  {
    name: "Social Delas",
    kind: "Venda de ingressos · protótipo para cliente",
    desc: "Lotes com virada automática, cupom de desconto, pagamento via PIX, ingresso com QR Code e painel com vendas e check-in.",
    stack: ["HTML", "CSS", "JavaScript"],
    href: "https://cayohenriquemarianobernardo.github.io/social-delas-prototipo/",
    cta: "Ver ao vivo",
    glow: "from-[#E8177D]/50 via-[#FF8757]/20",
    art: "ticket" as const,
  },
];

function ProjectArt({ kind }: { kind: "wedding" | "ticket" }) {
  if (kind === "wedding") {
    return (
      <div className="mx-auto w-44 rounded-[1.6rem] border border-white/10 bg-[#f6f0e7] p-3 shadow-2xl">
        <div className="relative h-24 rounded-xl bg-gradient-to-b from-[#f3ebe0] to-[#e6d9c7]">
          <svg viewBox="0 0 100 50" className="absolute inset-0 size-full" preserveAspectRatio="none" aria-hidden>
            <path d="M0 4 L50 34 L100 4" fill="none" stroke="#cdbba3" strokeWidth="1.2" />
          </svg>
          <span className="absolute top-[52%] left-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#7a2e3a] font-serif text-sm text-[#f3ebe0]">C</span>
        </div>
        <p className="mt-3 text-center font-serif text-sm text-[#3b2a20] italic">Você está convidado</p>
        <div className="mx-auto mt-3 h-7 w-32 rounded-full bg-[#293e31]" />
      </div>
    );
  }
  return (
    <div className="mx-auto w-44 rounded-[1.6rem] bg-gradient-to-br from-[#E8177D] to-[#FF8757] p-4 text-center text-white shadow-2xl">
      <p className="text-lg font-extrabold tracking-tight">Social Delas</p>
      <p className="text-[10px] font-semibold tracking-[0.2em] opacity-80">2ª EDIÇÃO</p>
      <p className="mx-auto mt-2 w-fit rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-semibold">1º Lote · Pista</p>
      <div className="my-3 border-t border-dashed border-white/50" />
      <div className="mx-auto grid size-20 grid-cols-5 gap-0.5 rounded-lg bg-white p-2" aria-hidden>
        {"1110110101111010101111011".split("").map((c, i) => (
          <span key={i} className={c === "1" ? "rounded-[2px] bg-[#2A0F1E]" : ""} />
        ))}
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <section id="projetos" className="container-x scroll-mt-24 py-24 md:py-32">
      <SectionHead eyebrow="Projetos" title="Trabalhos reais," accent="não mockups." sub="Projetos feitos para clientes de verdade, com o código aberto no GitHub." />
      <div className="mt-16 grid gap-5 md:grid-cols-2">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.1}>
            <a href={p.href} target="_blank" rel="noopener noreferrer" className="group glass block overflow-hidden rounded-3xl transition-colors hover:border-line-strong">
              <div className="relative grid h-72 place-items-center overflow-hidden border-b border-line">
                <div className={`absolute inset-0 bg-gradient-to-br ${p.glow} to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100`} />
                <div className="relative transition-transform duration-700 ease-out-expo group-hover:scale-105 group-hover:-rotate-2">
                  <ProjectArt kind={p.art} />
                </div>
              </div>
              <div className="p-7">
                <p className="eyebrow">{p.kind}</p>
                <h3 className="mt-3 flex items-center justify-between text-2xl font-semibold tracking-tight">
                  {p.name}
                  <span className="flex items-center gap-1 text-sm font-normal text-muted transition-colors group-hover:text-fg">
                    {p.cta} <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </h3>
                <p className="mt-3 text-muted">{p.desc}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <span key={s} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────────── processo ───────────────────────────── */

const STEPS = [
  ["Conversa", "Uma call gratuita de 30 minutos para entender seu negócio e o que o site precisa fazer."],
  ["Proposta", "Escopo, prazo e preço fechados por escrito. Sem surpresa no meio do caminho."],
  ["Design e código", "Você acompanha cada etapa com um link de prévia e pede ajustes quando quiser."],
  ["No ar", "Publicação, domínio configurado, treinamento do painel e 30 dias de suporte."],
];

export function Process() {
  return (
    <section id="processo" className="container-x scroll-mt-24 py-24 md:py-32">
      <SectionHead eyebrow="Processo" title="Simples, transparente," accent="sem enrolação." />
      <ol className="relative mt-16 grid gap-5 md:grid-cols-4">
        <div aria-hidden className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-blue via-purple to-pink opacity-40 md:block" />
        {STEPS.map(([t, d], i) => (
          <Reveal key={t} delay={i * 0.08}>
            <li className="relative">
              <span className="relative z-10 grid size-14 place-items-center rounded-2xl border border-line-strong bg-bg-2 font-mono text-sm text-fg shadow-[0_0_30px_-8px_rgb(191_90_242/0.6)]">
                0{i + 1}
              </span>
              <h3 className="mt-6 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

/* ───────────────────────────── perguntas ───────────────────────────── */

const FAQ = [
  ["Quanto tempo leva para o site ficar pronto?", "Uma landing page fica pronta em cerca de uma semana. Sites completos levam de 2 a 4 semanas e sistemas sob medida, de 4 a 8. No orçamento interativo você vê o prazo estimado para o seu caso."],
  ["Vou conseguir editar o site sozinho?", "Sim. Com o painel administrativo você troca textos, fotos, preços e o que mais precisar, sem mexer em código. E eu ensino a usar na entrega."],
  ["Preciso pagar tudo de uma vez?", "Não. O normal é 50% para começar e 50% na entrega, por PIX ou transferência. Projetos maiores podem ser divididos por etapas."],
  ["E o domínio e a hospedagem?", "Eu configuro tudo. O domínio fica no seu nome. Para a maioria dos sites a hospedagem sai de graça ou custa muito pouco por mês, e eu explico as opções na conversa."],
  ["Você usa inteligência artificial?", "Uso todos os dias, e não escondo. Mas não fico no copiar e colar: reviso, testo e entendo cada linha. A IA me deixa mais rápido; a responsabilidade pelo resultado continua sendo minha."],
  ["A conversa gratuita tem algum compromisso?", "Nenhum. São 30 minutos para entender o seu projeto e tirar dúvidas. Se fizer sentido, eu mando uma proposta depois."],
];

export function Faq() {
  return (
    <section id="faq" className="container-x scroll-mt-24 py-24 md:py-32">
      <SectionHead eyebrow="Perguntas" title="Dúvidas" accent="frequentes." />
      <div className="mx-auto mt-14 max-w-3xl divide-y divide-line border-y border-line">
        {FAQ.map(([q, a], i) => (
          <Reveal key={q} delay={i * 0.04} y={12}>
            <details className="group py-2 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-xl py-4 text-lg font-medium">
                {q}
                <Plus className="size-5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="pb-5 leading-relaxed text-muted">{a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────────── chamada final ───────────────────────────── */

export function FinalCta() {
  return (
    <section className="relative overflow-hidden py-28 md:py-40">
      <Aurora className="opacity-70" />
      <Reveal className="container-x relative text-center">
        <h2 className="mx-auto max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)] leading-[1] font-semibold tracking-[-0.045em] text-balance">
          Bora tirar sua ideia <span className="font-serif font-normal italic text-gradient">do papel?</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted">Escolha um horário. Em 30 minutos você sai com um plano claro para o seu site.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/agendar" size="lg">
            <CalendarCheck /> Agendar conversa gratuita
          </ButtonLink>
          <ButtonLink href="/orcamento" variant="glass" size="lg">
            Montar orçamento
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
