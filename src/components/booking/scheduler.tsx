"use client";

import { ArrowLeft, CalendarDays, Clock, Loader2, Video } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import { bookAction, refreshSlotsAction } from "@/app/actions/public";
import { Turnstile } from "@/components/turnstile";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import type { DaySlots } from "@/lib/slots";
import { TZ, TZ_OFFSET, cn, formatTime } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const dayFmt = (date: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, ...opts }).format(new Date(`${date}T12:00:00${TZ_OFFSET}`));

const PROJECT_TYPES = ["Landing page", "Site institucional", "Site para evento", "Loja virtual", "Sistema sob medida", "Ainda não sei"];

export function Scheduler({
  initial,
  meetingMinutes,
  quoteToken,
  quoteLabel,
  defaultProjectType,
  stamp,
}: {
  initial: DaySlots[];
  meetingMinutes: number;
  quoteToken: string;
  quoteLabel: string | null;
  defaultProjectType: string;
  stamp: string;
}) {
  const [days, setDays] = useState(initial);
  const [date, setDate] = useState<string | null>(initial[0]?.date ?? null);
  const [slot, setSlot] = useState<string | null>(null);
  const [state, action, pending] = useActionState(bookAction, null);

  // se o horário foi pego por outra pessoa, recarrega a agenda
  useEffect(() => {
    if (state && !state.ok && /horário/i.test(state.error)) {
      refreshSlotsAction().then((r) => {
        setDays(r.days);
        setSlot(null);
      });
    }
  }, [state]);

  const current = useMemo(() => days.find((d) => d.date === date), [days, date]);
  const fe = (state && !state.ok && state.fieldErrors) || {};

  if (!days.length) {
    return (
      <div className="glass rounded-3xl p-10 text-center">
        <CalendarDays className="mx-auto size-8 text-muted" />
        <p className="mt-4 text-lg font-medium">A agenda está cheia no momento.</p>
        <p className="mt-1 text-muted">Chame no WhatsApp que eu encontro um horário para você.</p>
      </div>
    );
  }

  return (
    <div className="glass overflow-hidden rounded-3xl">
      <AnimatePresence mode="wait" initial={false}>
        {!slot ? (
          <motion.div key="pick" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.35, ease }} className="p-5 md:p-8">
            <p className="eyebrow">1 · Escolha o dia</p>
            <div className="-mx-5 mt-4 flex snap-x gap-2 overflow-x-auto px-5 pb-2 md:-mx-8 md:px-8" role="listbox" aria-label="Dias disponíveis">
              {days.map((d) => {
                const active = d.date === date;
                return (
                  <button
                    key={d.date}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => setDate(d.date)}
                    className={cn(
                      "flex w-[4.5rem] shrink-0 snap-start flex-col items-center rounded-2xl border py-3 transition-all",
                      active ? "border-purple/50 bg-gradient-to-b from-purple/20 to-blue/10 text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg",
                    )}
                  >
                    <span className="text-[11px] tracking-wide uppercase">{dayFmt(d.date, { weekday: "short" }).replace(".", "")}</span>
                    <span className="mt-1 text-2xl font-semibold text-fg">{dayFmt(d.date, { day: "numeric" })}</span>
                    <span className="text-[11px]">{dayFmt(d.date, { month: "short" }).replace(".", "")}</span>
                  </button>
                );
              })}
            </div>

            {current && (
              <>
                <p className="eyebrow mt-8">2 · Escolha o horário · {dayFmt(current.date, { weekday: "long", day: "numeric", month: "long" })}</p>
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                  {current.slots.map((s, i) => (
                    <motion.button
                      key={s}
                      type="button"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      onClick={() => setSlot(s)}
                      className="rounded-xl border border-line py-3 text-sm font-medium tabular-nums transition-all hover:border-purple/50 hover:bg-purple/10"
                    >
                      {formatTime(new Date(s))}
                    </motion.button>
                  ))}
                </div>
              </>
            )}
            <p className="mt-6 flex items-center gap-2 text-xs text-faint">
              <Clock className="size-3.5" /> Horário de Brasília · {meetingMinutes} minutos · online
            </p>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.35, ease }} className="grid md:grid-cols-[17rem_1fr]">
            <div className="border-b border-line bg-white/[0.02] p-6 md:border-r md:border-b-0 md:p-8">
              <button type="button" onClick={() => setSlot(null)} className="flex items-center gap-1.5 text-sm text-muted hover:text-fg">
                <ArrowLeft className="size-4" /> Trocar horário
              </button>
              <p className="mt-6 text-sm text-muted">Sua conversa</p>
              <p className="mt-1 text-xl font-semibold capitalize">{dayFmt(date!, { weekday: "long", day: "numeric", month: "long" })}</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-gradient">{formatTime(new Date(slot))}</p>
              <ul className="mt-6 space-y-2 text-sm text-muted">
                <li className="flex items-center gap-2">
                  <Clock className="size-4" /> {meetingMinutes} minutos
                </li>
                <li className="flex items-center gap-2">
                  <Video className="size-4" /> Google Meet ou WhatsApp
                </li>
              </ul>
              {quoteLabel && (
                <p className="mt-6 rounded-xl border border-purple/30 bg-purple/10 p-3 text-xs text-fg/90">
                  Seu orçamento vai junto: <span className="font-medium">{quoteLabel}</span>
                </p>
              )}
            </div>
            <form
              // envio manual para não apagar o que o cliente digitou quando algum campo der erro
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                startTransition(() => action(data));
              }}
              className="relative space-y-4 p-6 md:p-8"
            >
              <input type="hidden" name="startsAt" value={slot} />
              <input type="hidden" name="quoteToken" value={quoteToken} />
              <input type="hidden" name="stamp" value={stamp} />
              <div aria-hidden className="absolute -left-[9999px]">
                <label>
                  Site <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome" name="name" error={fe.name}>
                  <Input id="name" name="name" autoComplete="name" required aria-invalid={!!fe.name} />
                </Field>
                <Field label="Empresa ou projeto (opcional)" name="company" error={fe.company}>
                  <Input id="company" name="company" autoComplete="organization" />
                </Field>
                <Field label="E-mail" name="email" error={fe.email}>
                  <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!fe.email} />
                </Field>
                <Field label="WhatsApp" name="whatsapp" error={fe.whatsapp}>
                  <Input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" required aria-invalid={!!fe.whatsapp} />
                </Field>
              </div>
              <Field label="Tipo de projeto" name="projectType" error={fe.projectType}>
                <Select id="projectType" name="projectType" defaultValue={defaultProjectType}>
                  <option value="">Selecione…</option>
                  {defaultProjectType && !PROJECT_TYPES.includes(defaultProjectType) && <option value={defaultProjectType}>{defaultProjectType}</option>}
                  {PROJECT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Conte um pouco sobre a sua ideia (opcional)" name="message" error={fe.message}>
                <Textarea id="message" name="message" rows={4} placeholder="O que você faz, o que o site precisa resolver, referências que você gosta…" />
              </Field>
              <Turnstile resetKey={state} />
              {state && !state.ok && <Alert>{state.error}</Alert>}
              <Button type="submit" size="lg" className="w-full" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />} Confirmar agendamento
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
