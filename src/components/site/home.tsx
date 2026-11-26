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
import { CountUp, ScrollLine, ScrollTextReveal, ScrollTilt, Spotlight, WordsReveal } from "./motion";
import { Reveal } from "./reveal";

function SectionHead({ eyebrow, title, accent, sub, align = "center" }: { eyebrow: string; title: string; accent?: string; sub?: string; align?: "center" | "left" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <h2 className="mt-5 text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance">
        <WordsReveal text={title} />{" "}
        {accent && <WordsReveal text={accent} delay={0.15} className="font-serif font-normal tracking-[-0.02em] italic" gradient />}
      </h2>
      {sub && (
        <Reveal delay={0.2}>
          <p className="mt-6 text-lg text-pretty text-muted md:text-xl">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}

function IconTile({ children }: { children: React.ReactNode }) {
  return <span className="grid size-11 place-items-center rounded-xl border border-line-strong bg-white/[0.06] text-fg [&_svg]:size-5">{children}</span>;
}

/* ───────────────────────────── hero ───────────────────────────── */

const HEADLINE = ["Seu", "negócio", "merece", "um", "site"];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-36 pb-24 md:pt-44 md:pb-32">
      <Aurora />
      <div className="container-x relative text-center">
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

        <h1 className="mx-auto mt-8 max-w-5xl text-[clamp(3rem,9vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.055em] text-balance">
          {HEADLINE.map((w, i) => (
            <span key={w} className="word" style={{ "--d": `${0.1 + i * 0.07}s` } as React.CSSProperties}>
              {w}&nbsp;
            </span>
          ))}
          <span className="word font-serif font-normal tracking-[-0.03em] italic text-gradient" style={{ "--d": "0.5s" } as React.CSSProperties}>
            à altura.
          </span>
        </h1>

        <p className="rise mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-pretty text-muted md:text-xl" style={{ "--d": "0.7s" } as React.CSSProperties}>
          Sites e sistemas sob medida, rápidos, bonitos e seguros de verdade. Monte seu orçamento em um minuto e agende uma conversa gratuita.
        </p>

        <div className="rise mt-10 flex flex-wrap justify-center gap-3" style={{ "--d": "0.85s" } as React.CSSProperties}>
          <ButtonLink href="/orcamento" size="lg" className="btn-shine">
            <Sparkles /> Montar meu orçamento
          </ButtonLink>
          <ButtonLink href="/agendar" variant="glass" size="lg">
            Agendar conversa <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" />
          </ButtonLink>
        </div>
      </div>

      <div className="container-x relative mt-20 md:mt-24">
        <div className="rise" style={{ "--d": "1s" } as React.CSSProperties}>
          <ScrollTilt>
            <HeroVisual />
          </ScrollTilt>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── faixa ───────────────────────────── */

const MARQUEE = ["Landing pages", "Sites institucionais", "Painel administrativo", "Agendamento online", "Lojas virtuais", "Sites para eventos", "Venda de ingressos", "Área de clientes", "SEO técnico", "Segurança"];

export function Marquee() {
  return (
    <div className="relative overflow-hidden border-y border-line py-6 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="flex w-max animate-marquee gap-12">
        {[...MARQUEE, ...MARQUEE].map((m, i) => (
          <span key={i} className="flex items-center gap-12 text-2xl font-medium tracking-tight whitespace-nowrap text-white/35 md:text-3xl">
            {m} <span aria-hidden className="size-1.5 rounded-full bg-white/30" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────────── manifesto ───────────────────────────── */

export function Statement() {
  return (
    <section className="container-x py-28 md:py-40">
      <p className="eyebrow mb-8">Como eu trabalho</p>
      <ScrollTextReveal
        className="max-w-5xl text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.12] font-semibold tracking-[-0.035em]"
        text="Cada site é desenhado do zero, escrito linha por linha e protegido como se fosse meu. Sem template, sem atalho. Só o seu negócio do jeito que ele merece ser visto."
      />
      <div className="mt-16 grid max-w-3xl grid-cols-3 gap-6 border-t border-line pt-8">
        {[
          { to: 100, suffix: "%", label: "sob medida" },
          { to: 30, suffix: " min", label: "de conversa grátis" },
          { to: 30, suffix: " dias", label: "de suporte após a entrega" },
        ].map((s) => (
          <div key={s.label}>
            <CountUp to={s.to} suffix={s.suffix} className="text-3xl font-semibold tracking-tight md:text-5xl" />
            <p className="mt-2 text-sm text-faint">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────────── serviços (bento) ───────────────────────────── */

function Bento({ className, delay = 0, children }: { className?: string; delay?: number; children: React.ReactNode }) {
  return (
    <Reveal className={className} delay={delay}>
      <Spotlight as="article" className="glass h-full overflow-hidden rounded-3xl p-8">
        {children}
      </Spotlight>
    </Reveal>
  );
}

export function Services() {
  return (
    <section id="servicos" className="container-x scroll-mt-24 py-24 md:py-32">
      <SectionHead eyebrow="Serviços" title="Do primeiro rabisco ao" accent="site no ar." sub="Cuido de tudo: design, código, publicação e segurança. Você só aprova." />
      <div className="mt-16 grid gap-4 md:grid-cols-6">
        <Bento className="md:col-span-4">
          <div aria-hidden className="absolute -right-24 -bottom-28 size-80 rounded-full bg-white/[0.06] blur-3xl" />
          <IconTile><Globe /></IconTile>
          <h3 className="mt-6 text-2xl font-semibold tracking-tight">Sites institucionais e landing pages</h3>
          <p className="mt-3 max-w-md text-muted">Design exclusivo, pensado para transformar visita em cliente. Nada de template genérico.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Design sob medida", "Otimizado para o Google", "Botão de WhatsApp", "Analytics"].map((t) => (
              <span key={t} className="rounded-full border border-line bg-white/[0.03] px-3 py-1 text-xs text-muted">{t}</span>
            ))}
          </div>
        </Bento>
        <Bento className="md:col-span-2" delay={0.06}>
          <IconTile><SlidersHorizontal /></IconTile>
          <h3 className="mt-6 text-xl font-semibold tracking-tight">Painel administrativo</h3>
          <p className="mt-3 text-muted">Você edita textos, fotos e preços sem depender de ninguém.</p>
        </Bento>
        <Bento className="md:col-span-2" delay={0.03}>
          <IconTile><CalendarCheck /></IconTile>
          <h3 className="mt-6 text-xl font-semibold tracking-tight">Agendamentos e reservas</h3>
          <p className="mt-3 text-muted">Clientes marcam horário sozinhos, sem troca de mensagens.</p>
        </Bento>
        <Bento className="md:col-span-2" delay={0.06}>
          <div className="flex gap-2">
            <IconTile><PartyPopper /></IconTile>
            <IconTile><Ticket /></IconTile>
          </div>
          <h3 className="mt-6 text-xl font-semibold tracking-tight">Eventos e ingressos</h3>
          <p className="mt-3 text-muted">Convites, confirmação de presença, lotes, cupons e check-in.</p>
        </Bento>
        <Bento className="md:col-span-2" delay={0.09}>
          <IconTile><Smartphone /></IconTile>
          <h3 className="mt-6 text-xl font-semibold tracking-tight">Feito para o celular</h3>
          <p className="mt-3 text-muted">A maioria dos seus clientes chega pelo telefone. O site nasce pensado para eles.</p>
        </Bento>
        <Reveal className="md:col-span-6" delay={0.03}>
          <Spotlight as="article" className="glass grid gap-8 overflow-hidden rounded-3xl p-8 md:grid-cols-[1fr_1.2fr] md:items-center md:p-10">
            <div>
              <IconTile><ShieldCheck /></IconTile>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">Segurança de verdade, não só cadeado no navegador</h3>
              <p className="mt-3 text-muted">Estudo cibersegurança e aplico em cada projeto o que protege você e os dados dos seus clientes.</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                [Lock, "Senhas com hash Argon2"],
                [ShieldCheck, "Proteção contra OWASP Top 10"],
                [Gauge, "Limite de tentativas de login"],
                [Code2, "Dados validados no servidor"],
                [Bot, "CAPTCHA contra robôs e spam"],
                [Check, "Boas práticas da LGPD"],
              ].map(([Icon, label]) => {
                const I = Icon as typeof Lock;
                return (
                  <li key={label as string} className="flex items-center gap-3 rounded-2xl border border-line bg-white/[0.02] px-4 py-3 text-sm">
                    <I className="size-4 shrink-0 text-fg/70" /> {label as string}
                  </li>
                );
              })}
            </ul>
          </Spotlight>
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
        <Spotlight className="ring-gradient overflow-hidden rounded-[2rem] bg-bg-2 p-8 md:p-14">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(255_255_255/0.09),transparent_55%)]" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <MousePointerClick className="size-3.5" /> Orçamento interativo
              </p>
              <h2 className="mt-5 text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance">
                <WordsReveal text="Quanto custa o seu site?" />{" "}
                <WordsReveal text="Descubra agora." delay={0.2} className="font-serif font-normal italic" gradient />
              </h2>
              <p className="mt-6 max-w-lg text-lg text-muted">
                Escolha o tipo de site, as funcionalidades e o prazo. O preço e a data de entrega aparecem na hora, sem formulário chato e sem esperar resposta.
              </p>
              <ButtonLink href="/orcamento" size="lg" className="btn-shine mt-8">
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
                  <div key={label as string} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${on ? "border-white/25 bg-white/[0.07]" : "border-line bg-white/[0.02] text-muted"}`}>
                    <I className="size-4" />
                    <span className="flex-1">{label as string}</span>
                    <span className={`grid size-5 place-items-center rounded-md ${on ? "bg-white text-black" : "border border-line-strong"}`}>
                      {on ? <Check className="size-3" strokeWidth={3} /> : null}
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
        </Spotlight>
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
            <Spotlight
              as="article"
              className={`flex h-full flex-col rounded-3xl p-8 transition-transform duration-500 ease-out-expo hover:-translate-y-1 ${p.highlighted ? "ring-gradient bg-gradient-to-b from-white/[0.09] to-bg-2 shadow-[0_40px_100px_-40px_rgb(255_255_255/0.25)]" : "glass"}`}
            >
              {p.highlighted && (
                <span className="absolute -top-3 left-8 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black">Mais escolhido</span>
              )}
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className="mt-1.5 text-sm text-muted">{p.tagline}</p>
              <p className="mt-8 text-sm text-faint">a partir de</p>
              <p className="text-5xl font-semibold tracking-[-0.045em]">{formatBRL(p.fromPriceCents)}</p>
              <p className="mt-2 text-sm text-muted">entrega em ~{describeDays(p.deliveryDays)}</p>
              <ul className="mt-8 flex-1 space-y-3 border-t border-line pt-8">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-fg/60" />
                    <span className="text-fg/90">{f}</span>
                  </li>
                ))}
              </ul>
              <ButtonLink href={`/agendar?pacote=${encodeURIComponent(p.name)}`} variant={p.highlighted ? "primary" : "glass"} className={`mt-10 w-full ${p.highlighted ? "btn-shine" : ""}`}>
                Quero esse <ArrowRight />
              </ButtonLink>
            </Spotlight>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <p className="mt-10 text-center text-sm text-muted">
          Precisa de algo diferente?{" "}
          <Link href="/orcamento" className="text-fg underline decoration-white/30 underline-offset-4 hover:decoration-white">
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
    kind: "Site de casamento · no ar",
    desc: "Convites individuais com envelope digital, confirmação de presença, lista de presentes com reserva em tempo real e painel para os noivos.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Playwright"],
    href: "https://www.nossodia.art.br/",
    host: "nossodia.art.br",
    cta: "Ver site",
    code: "https://github.com/CayoHenriqueMarianoBernardo/site-casamento",
    art: "wedding" as const,
  },
  {
    name: "Social Delas",
    kind: "Venda de ingressos · protótipo para cliente",
    desc: "Lotes com virada automática, cupom de desconto, pagamento via PIX, ingresso com QR Code e painel com vendas e check-in.",
    stack: ["HTML", "CSS", "JavaScript"],
    href: "https://cayohenriquemarianobernardo.github.io/social-delas-prototipo/",
    host: "protótipo ao vivo",
    cta: "Ver protótipo",
    code: "https://github.com/CayoHenriqueMarianoBernardo/social-delas-prototipo",
    art: "ticket" as const,
  },
];

function ProjectArt({ kind }: { kind: "wedding" | "ticket" }) {
  if (kind === "wedding") {
    return (
      <div className="mx-auto w-48 rounded-[1.7rem] border border-white/10 bg-[#f6f0e7] p-3 shadow-2xl">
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
    <div className="mx-auto w-48 rounded-[1.7rem] bg-gradient-to-br from-[#E8177D] to-[#FF8757] p-4 text-center text-white shadow-2xl">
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
      <SectionHead eyebrow="Projetos" title="Trabalhos reais," accent="não mockups." sub="Feitos para clientes de verdade. Passe o mouse para ver em cores." />
      <div className="mt-16 grid gap-5 md:grid-cols-2">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.1}>
            <Spotlight as="article" className="group glass overflow-hidden rounded-3xl transition-colors hover:border-line-strong">
              <a href={p.href} target="_blank" rel="noopener noreferrer" className="block" aria-label={`${p.cta}: ${p.name}`}>
                <div className="relative grid h-80 place-items-center overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_center,rgb(255_255_255/0.07),transparent_65%)]">
                  <div className="relative grayscale transition-all duration-700 ease-out-expo group-hover:scale-105 group-hover:-rotate-2 group-hover:grayscale-0">
                    <ProjectArt kind={p.art} />
                  </div>
                  <span className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full border border-line bg-bg/70 px-3 py-1 font-mono text-[11px] text-muted backdrop-blur">
                    <Globe className="size-3" /> {p.host}
                  </span>
                </div>
              </a>
              <div className="p-7">
                <p className="eyebrow">{p.kind}</p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight">{p.name}</h3>
                <p className="mt-3 text-muted">{p.desc}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <span key={s} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">{s}</span>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <ButtonLink href={p.href} target="_blank" rel="noopener noreferrer" size="sm">
                    {p.cta} <ArrowUpRight />
                  </ButtonLink>
                  <ButtonLink href={p.code} target="_blank" rel="noopener noreferrer" variant="ghost" size="sm">
                    <Code2 /> Código
                  </ButtonLink>
                </div>
              </div>
            </Spotlight>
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
      <div className="relative mt-16">
        <ScrollLine className="absolute top-7 right-[12%] left-[12%] hidden md:block" />
        <ol className="relative grid gap-8 md:grid-cols-4 md:gap-5">
          {STEPS.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.1}>
              <li>
                <span className="relative z-10 grid size-14 place-items-center rounded-2xl border border-line-strong bg-bg-2 font-mono text-sm text-fg shadow-[0_0_40px_-10px_rgb(255_255_255/0.35)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-6 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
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
      <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
        <SectionHead eyebrow="Perguntas" title="Dúvidas" accent="frequentes." align="left" sub="Não achou a sua? Pergunte na conversa gratuita." />
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map(([q, a], i) => (
            <Reveal key={q} delay={i * 0.04} y={12}>
              <details className="group py-2 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-xl py-4 text-lg font-medium transition-colors hover:text-white">
                  {q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line transition-all duration-300 group-open:rotate-45 group-open:bg-white group-open:text-black">
                    <Plus className="size-4" />
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-muted">{a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── chamada final ───────────────────────────── */

export function FinalCta() {
  return (
    <section className="relative overflow-hidden py-32 md:py-44">
      <Aurora className="opacity-80" />
      <div className="container-x relative text-center">
        <h2 className="mx-auto max-w-4xl text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-balance">
          <WordsReveal text="Bora tirar sua ideia" />{" "}
          <WordsReveal text="do papel?" delay={0.2} className="font-serif font-normal italic" gradient />
        </h2>
        <Reveal delay={0.3}>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted">Escolha um horário. Em 30 minutos você sai com um plano claro para o seu site.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/agendar" size="lg" className="btn-shine">
              <CalendarCheck /> Agendar conversa gratuita
            </ButtonLink>
            <ButtonLink href="/orcamento" variant="glass" size="lg">
              Montar orçamento
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
