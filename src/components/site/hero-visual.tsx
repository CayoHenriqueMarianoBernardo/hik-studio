"use client";

import { CalendarCheck, Check, Clock, Lock, Rocket, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

const ITEMS = [
  { icon: Rocket, label: "Site institucional", price: 2200 },
  { icon: SlidersHorizontal, label: "Painel administrativo", price: 900 },
  { icon: CalendarCheck, label: "Agendamento online", price: 700 },
];

const brl = (n: number) => `R$ ${n.toLocaleString("pt-BR")}`;

/**
 * Janela grande que mostra o configurador de orçamento "se montando sozinho":
 * os itens vão sendo marcados e o total sobe. Envolvida por ScrollTilt na home.
 */
export function HeroVisual() {
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setOn(ITEMS.length), 0);
      return () => clearTimeout(t);
    }
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % (ITEMS.length + 2);
      setOn(Math.min(i, ITEMS.length));
    }, 1400);
    return () => clearInterval(id);
  }, []);
  const total = ITEMS.slice(0, on).reduce((s, x) => s + x.price, 0);

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* brilho atrás da janela */}
      <div aria-hidden className="absolute inset-x-[10%] -top-10 h-2/3 rounded-full bg-white/[0.07] blur-[90px]" />

      <div className="glass relative overflow-hidden rounded-[28px] bg-bg-2/80">
        <div className="flex h-11 items-center gap-2 border-b border-line px-5">
          <span className="size-3 rounded-full bg-white/20" />
          <span className="size-3 rounded-full bg-white/12" />
          <span className="size-3 rounded-full bg-white/8" />
          <span className="mx-auto flex h-6 w-[min(60%,22rem)] items-center justify-center gap-1.5 rounded-lg bg-white/[0.05] font-mono text-[11px] text-faint">
            <Lock className="size-3" /> hik.dev/orcamento
          </span>
        </div>

        <div className="grid gap-6 p-5 md:grid-cols-[1.25fr_1fr] md:p-8">
          <div>
            <p className="eyebrow !text-[10px]">Monte o seu site</p>
            <div className="mt-4 space-y-2.5">
              {ITEMS.map((it, i) => {
                const active = i < on;
                const Icon = it.icon;
                return (
                  <div
                    key={it.label}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 transition-all duration-500 ${active ? "border-white/30 bg-white/[0.07]" : "border-line bg-white/[0.015]"}`}
                  >
                    <span className={`grid size-9 place-items-center rounded-xl transition-colors duration-500 ${active ? "bg-metal text-black" : "bg-white/[0.05] text-muted"}`}>
                      <Icon className="size-4" />
                    </span>
                    <span className="flex-1 text-sm font-medium">{it.label}</span>
                    <span className="hidden font-mono text-xs text-faint sm:block">+ {brl(it.price)}</span>
                    <span className={`grid size-5 place-items-center rounded-md border transition-all duration-500 ${active ? "border-transparent bg-white text-black" : "border-line-strong"}`}>
                      {active && <Check className="size-3" strokeWidth={3} />}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ring-gradient relative flex flex-col justify-between rounded-2xl bg-white/[0.03] p-5">
            <div>
              <p className="eyebrow flex items-center gap-1.5 !text-[10px]">
                <Sparkles className="size-3" /> Seu orçamento
              </p>
              <p className="mt-4 text-sm text-muted">Investimento estimado</p>
              <motion.p key={total} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mt-1 text-3xl font-semibold tracking-[-0.03em] tabular-nums md:text-4xl">
                {total ? brl(total) : "R$ —"}
              </motion.p>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                <Clock className="size-3.5" /> {on === 0 ? "Escolha as opções" : `Pronto em ${on + 1} semanas`}
              </p>
            </div>
            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div className="h-full rounded-full bg-metal" animate={{ width: `${(on / ITEMS.length) * 100}%` }} transition={{ duration: 0.7, ease }} />
            </div>
            <div className="mt-5 flex h-10 items-center justify-center rounded-full bg-white text-sm font-medium text-black">Salvar orçamento</div>
          </div>
        </div>
      </div>

      {/* cartões flutuantes */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.2, duration: 0.9, ease }}
        className="absolute -bottom-6 left-2 hidden sm:block md:-left-8"
      >
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="glass flex items-center gap-3 rounded-2xl bg-bg/80 py-3 pr-5 pl-3">
          <span className="grid size-10 place-items-center rounded-xl bg-white/10">
            <CalendarCheck className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-medium">Conversa agendada</span>
            <span className="block text-xs text-muted">Qui, 14:30 · Google Meet</span>
          </span>
        </motion.div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.45, duration: 0.9, ease }}
        className="absolute -top-5 right-2 hidden sm:block md:-right-8"
      >
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="glass flex items-center gap-2 rounded-full bg-bg/80 py-1.5 pr-4 pl-1.5 text-xs">
          <span className="grid size-6 place-items-center rounded-full bg-white text-black">
            <ShieldCheck className="size-3.5" />
          </span>
          HTTPS · Argon2 · LGPD
        </motion.div>
      </motion.div>
    </div>
  );
}
