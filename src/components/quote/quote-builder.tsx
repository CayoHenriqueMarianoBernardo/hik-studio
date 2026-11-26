"use client";

import { ArrowRight, Check, Clock, FileText, Loader2, Minus, Plus, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { saveQuoteAction } from "@/app/actions/public";
import { OptionIcon } from "@/components/icon";
import { Turnstile } from "@/components/turnstile";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui";
import { MAX_PAGES, MIN_PAGES, computeQuote, describeDays, type PricedOption, type PricingSettings } from "@/lib/quote";
import { cn, formatBRL } from "@/lib/utils";
import { AnimatedNumber } from "./animated-number";

const ease = [0.16, 1, 0.3, 1] as const;
const brl = (n: number) => formatBRL(Math.round(n / 100) * 100);

function Step({ n, title, sub, children }: { n: number; title: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="scroll-mt-28" aria-labelledby={`step-${n}`}>
      <div className="mb-5 flex items-baseline gap-4">
        <span className="font-mono text-sm text-purple">0{n}</span>
        <div>
          <h2 id={`step-${n}`} className="text-2xl font-semibold tracking-tight">
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted">{sub}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function OptionCard({
  option,
  selected,
  onClick,
  multi,
  meta,
}: {
  option: PricedOption;
  selected: boolean;
  onClick: () => void;
  multi?: boolean;
  meta: string;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "group relative flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-300 ease-out-expo",
        selected
          ? "border-purple/50 bg-gradient-to-br from-purple/[0.14] to-blue/[0.06] shadow-[0_10px_40px_-14px_rgb(191_90_242/0.55)]"
          : "border-line bg-white/[0.02] hover:border-line-strong hover:bg-white/[0.04]",
      )}
    >
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-xl transition-colors",
          selected ? "bg-gradient-to-br from-blue via-purple to-pink text-white" : "bg-white/[0.05] text-muted group-hover:text-fg",
        )}
      >
        <OptionIcon name={option.icon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{option.label}</span>
        <span className="mt-0.5 block text-sm text-muted">{option.description}</span>
        <span className="mt-2 block font-mono text-xs text-faint">{meta}</span>
      </span>
      <span
        aria-hidden
        className={cn(
          "grid size-5 shrink-0 place-items-center border transition-all",
          multi ? "rounded-md" : "rounded-full",
          selected ? "border-transparent bg-purple text-white" : "border-line-strong",
        )}
      >
        {selected && <Check className="size-3" strokeWidth={3} />}
      </span>
    </button>
  );
}

export function QuoteBuilder({ options, pricing, stamp }: { options: PricedOption[]; pricing: PricingSettings; stamp: string }) {
  const bases = options.filter((o) => o.kind === "BASE");
  const addons = options.filter((o) => o.kind === "ADDON");
  const urgencies = options.filter((o) => o.kind === "URGENCY");

  const [baseId, setBaseId] = useState<string | null>(null);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [pages, setPages] = useState(pricing.includedPages);
  const [urgencyId, setUrgencyId] = useState<string | null>(
    urgencies.find((u) => u.pricePercent === 0)?.id ?? urgencies[0]?.id ?? null,
  );
  const [contactOpen, setContactOpen] = useState(false);

  const result = useMemo(
    () => computeQuote(options, pricing, { baseId, addonIds, pages, urgencyId }),
    [options, pricing, baseId, addonIds, pages, urgencyId],
  );

  const toggleAddon = (id: string) => setAddonIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const steps = [!!baseId, addonIds.length > 0, true, !!urgencyId];
  const progress = steps.filter(Boolean).length / steps.length;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <div className="space-y-14 pb-28 lg:pb-0">
        <Step n={1} title="Que tipo de site você precisa?" sub="Escolha o que mais se parece com a sua ideia.">
          <div role="radiogroup" aria-labelledby="step-1" className="grid gap-3 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
            {bases.map((o) => (
              <OptionCard key={o.id} option={o} selected={baseId === o.id} onClick={() => setBaseId(o.id)} meta={`a partir de ${formatBRL(o.priceCents)}`} />
            ))}
          </div>
        </Step>

        <Step n={2} title="O que ele precisa fazer?" sub="Marque quantas quiser. Pode pular se não precisar de nenhuma.">
          <div className="grid gap-3 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
            {addons.map((o) => (
              <OptionCard key={o.id} option={o} multi selected={addonIds.includes(o.id)} onClick={() => toggleAddon(o.id)} meta={`+ ${formatBRL(o.priceCents)}`} />
            ))}
          </div>
        </Step>

        <Step n={3} title="Quantas páginas?" sub={`${pricing.includedPages} já estão incluídas. Cada página extra soma ${formatBRL(pricing.extraPagePriceCents)}.`}>
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setPages((p) => Math.max(MIN_PAGES, p - 1))}
                className="grid size-11 place-items-center rounded-full border border-line hover:bg-white/[0.06]"
                aria-label="Menos uma página"
              >
                <Minus className="size-4" />
              </button>
              <div className="flex-1 text-center">
                <span className="text-4xl font-semibold tabular-nums">{pages}</span>
                <span className="ml-2 text-muted">página{pages > 1 ? "s" : ""}</span>
              </div>
              <button
                type="button"
                onClick={() => setPages((p) => Math.min(MAX_PAGES, p + 1))}
                className="grid size-11 place-items-center rounded-full border border-line hover:bg-white/[0.06]"
                aria-label="Mais uma página"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <input
              type="range"
              min={MIN_PAGES}
              max={15}
              value={Math.min(pages, 15)}
              onChange={(e) => setPages(Number(e.target.value))}
              aria-label="Número de páginas"
              className="mt-5 w-full accent-purple"
            />
            <p className="mt-2 text-xs text-faint">Ex.: início, sobre, serviços, contato, blog…</p>
          </div>
        </Step>

        <Step n={4} title="Para quando?" sub="Prazo mais curto significa prioridade na minha agenda.">
          <div role="radiogroup" aria-labelledby="step-4" className="grid gap-3 sm:grid-cols-3">
            {urgencies.map((o) => (
              <OptionCard
                key={o.id}
                option={o}
                selected={urgencyId === o.id}
                onClick={() => setUrgencyId(o.id)}
                meta={o.pricePercent === 0 ? "preço normal" : `${o.pricePercent > 0 ? "+" : ""}${o.pricePercent}% no valor`}
              />
            ))}
          </div>
        </Step>
      </div>

      {/* resumo */}
      <aside className="lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="ring-gradient relative overflow-hidden rounded-3xl bg-bg-2/90 p-6 backdrop-blur-xl">
          <div className="absolute -top-20 -right-16 size-56 rounded-full bg-purple/25 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="eyebrow flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-purple" /> Seu orçamento
              </p>
              <span className="font-mono text-xs text-faint">{Math.round(progress * 100)}%</span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-blue via-purple to-pink" animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.6, ease }} />
            </div>

            {result.lines.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-lg font-medium">Comece escolhendo o tipo de site</p>
                <p className="mt-1 text-sm text-muted">O preço aparece aqui na hora.</p>
              </div>
            ) : (
              <>
                <div className="mt-6">
                  <p className="text-sm text-muted">Investimento estimado</p>
                  <p className="mt-1 text-[2.1rem] leading-tight font-semibold tracking-[-0.03em]">
                    <AnimatedNumber value={result.minCents} format={brl} />
                    <span className="text-muted"> – </span>
                    <AnimatedNumber value={result.maxCents} format={brl} />
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                    <Clock className="size-4 text-teal" /> Pronto em <span className="text-fg">{describeDays(result.days)}</span>
                  </p>
                </div>
                <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
                  <AnimatePresence initial={false}>
                    {result.lines.map((l) => (
                      <motion.li
                        key={l.label}
                        layout
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.3, ease }}
                        className="flex justify-between gap-3"
                      >
                        <span className="text-muted">{l.label}</span>
                        <span className="tabular-nums">{formatBRL(l.cents)}</span>
                      </motion.li>
                    ))}
                    {result.urgency && result.urgency.percent !== 0 && (
                      <motion.li key="urg" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-between gap-3">
                        <span className="text-muted">Prazo: {result.urgency.label}</span>
                        <span className={result.urgency.percent > 0 ? "text-orange" : "text-green"}>
                          {result.urgency.percent > 0 ? "+" : ""}
                          {result.urgency.percent}%
                        </span>
                      </motion.li>
                    )}
                  </AnimatePresence>
                </ul>
              </>
            )}

            <Button className="mt-7 w-full" size="lg" disabled={!result.complete} onClick={() => setContactOpen(true)}>
              <FileText /> Salvar e receber orçamento
            </Button>
            <p className="mt-3 text-center text-xs text-faint">Estimativa sem compromisso. O valor final é fechado na conversa.</p>
          </div>
        </div>
      </aside>

      {/* barra fixa no celular */}
      <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
        <div className="glass flex items-center gap-3 rounded-2xl bg-bg/85 p-3 pl-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">{result.lines.length ? describeDays(result.days) : "Escolha o tipo de site"}</p>
            <p className="truncate text-lg font-semibold tabular-nums">
              {result.lines.length ? <AnimatedNumber value={result.minCents} format={brl} /> : "R$ —"}
            </p>
          </div>
          <Button disabled={!result.complete} onClick={() => setContactOpen(true)}>
            Salvar <ArrowRight />
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {contactOpen && (
          <ContactDialog
            onClose={() => setContactOpen(false)}
            stamp={stamp}
            selection={{ baseId: baseId!, addonIds, pages, urgencyId: urgencyId! }}
            summary={`${brl(result.minCents)} – ${brl(result.maxCents)} · ${describeDays(result.days)}`}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ContactDialog({
  onClose,
  selection,
  summary,
  stamp,
}: {
  onClose: () => void;
  stamp: string;
  selection: { baseId: string; addonIds: string[]; pages: number; urgencyId: string };
  summary: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [attempt, setAttempt] = useState(0);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const contact = {
      name: String(f.get("name") ?? ""),
      email: String(f.get("email") ?? ""),
      whatsapp: String(f.get("whatsapp") ?? ""),
      notes: String(f.get("notes") ?? ""),
    };
    const human = { stamp, turnstile: String(f.get("turnstile") ?? ""), website: String(f.get("website") ?? "") };
    start(async () => {
      const res = await saveQuoteAction({ selection, contact, human });
      setAttempt((n) => n + 1);
      if (res.ok) {
        router.push(`/orcamento/${res.data.token}`);
      } else {
        setError(res.error);
        setFieldErrors(res.fieldErrors ?? {});
      }
    });
  }

  return (
    <motion.div
      className="fixed inset-0 z-[70] grid place-items-end bg-black/60 p-3 backdrop-blur-sm sm:place-items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.97 }}
        transition={{ duration: 0.35, ease }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className="glass relative w-full max-w-lg rounded-3xl bg-bg-2/95 p-6 sm:p-8"
      >
        <button type="button" onClick={onClose} className="absolute top-4 right-4 grid size-9 place-items-center rounded-full text-muted hover:bg-white/[0.06] hover:text-fg" aria-label="Fechar">
          <X className="size-4" />
        </button>
        <h2 id="contact-title" className="text-2xl font-semibold tracking-tight">
          Quase lá!
        </h2>
        <p className="mt-1 text-sm text-muted">
          Para onde mando o seu orçamento? <span className="text-fg">{summary}</span>
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <Field label="Seu nome" name="name" error={fieldErrors.name}>
            <Input id="name" name="name" autoComplete="name" required autoFocus aria-invalid={!!fieldErrors.name} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="E-mail" name="email" error={fieldErrors.email}>
              <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!fieldErrors.email} />
            </Field>
            <Field label="WhatsApp (opcional)" name="whatsapp" error={fieldErrors.whatsapp}>
              <Input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" aria-invalid={!!fieldErrors.whatsapp} />
            </Field>
          </div>
          <Field label="Algo mais que eu deva saber? (opcional)" name="notes" error={fieldErrors.notes}>
            <Textarea id="notes" name="notes" rows={3} placeholder="Seu ramo, sites que você gosta, ideias…" />
          </Field>
          <div aria-hidden className="absolute -left-[9999px]">
            <label>
              Site <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <Turnstile resetKey={attempt} />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Sparkles />} Gerar meu orçamento
          </Button>
          <p className="text-center text-xs text-faint">Uso seus dados só para falar sobre este orçamento.</p>
        </form>
      </motion.div>
    </motion.div>
  );
}
