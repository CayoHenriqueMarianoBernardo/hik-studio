"use client";

import { CalendarCheck, Check, Lock, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const ease = [0.16, 1, 0.3, 1] as const;

/** Composição do hero: navegador com um site + cartões flutuantes (agendamento, orçamento, segurança). */
export function HeroVisual() {
  const reduce = useReducedMotion();
  const float = (d: number, amp = 8) =>
    reduce ? {} : { animate: { y: [0, -amp, 0] }, transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay: d } };

  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[34rem] [perspective:1400px]">
      {/* navegador */}
      <motion.div
        initial={{ opacity: 0, rotateX: 14, rotateY: -10, y: 40 }}
        animate={{ opacity: 1, rotateX: 6, rotateY: -8, y: 0 }}
        transition={{ duration: 1.2, ease, delay: 0.2 }}
        className="glass absolute inset-x-[4%] top-[6%] bottom-[10%] overflow-hidden rounded-[22px] bg-bg-2/70 [transform-style:preserve-3d]"
      >
        <div className="flex h-9 items-center gap-1.5 border-b border-line px-4">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto flex h-5 w-1/2 items-center justify-center gap-1 rounded-md bg-white/[0.05] font-mono text-[10px] text-faint">
            <Lock className="size-2.5" /> seunegocio.com.br
          </span>
        </div>
        <div className="relative p-5">
          <div className="absolute -top-10 right-0 size-48 rounded-full bg-purple/30 blur-3xl" />
          <div className="h-2 w-16 rounded-full bg-white/15" />
          <div className="mt-4 h-5 w-4/5 rounded-md bg-gradient-to-r from-white/80 to-white/40" />
          <div className="mt-2 h-5 w-3/5 rounded-md bg-gradient-to-r from-blue via-purple to-pink opacity-90" />
          <div className="mt-4 space-y-1.5">
            <div className="h-1.5 w-11/12 rounded-full bg-white/10" />
            <div className="h-1.5 w-9/12 rounded-full bg-white/10" />
          </div>
          <div className="mt-5 flex gap-2">
            <div className="h-7 w-24 rounded-full bg-white/90" />
            <div className="h-7 w-20 rounded-full border border-line-strong" />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2.5">
            {["from-blue/40", "from-purple/40", "from-pink/40"].map((c, i) => (
              <motion.div
                key={c}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + i * 0.12, duration: 0.7, ease }}
                className={`aspect-[4/3] rounded-xl border border-line bg-gradient-to-br ${c} to-transparent`}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* agendamento confirmado */}
      <motion.div
        initial={{ opacity: 0, x: -30, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: 1.1, duration: 0.9, ease }}
        className="absolute bottom-[2%] left-0 sm:-left-[6%]"
      >
        <motion.div {...float(0)} className="glass flex items-center gap-3 rounded-2xl bg-bg/70 py-3 pr-5 pl-3">
          <span className="grid size-10 place-items-center rounded-xl bg-green/15 text-green">
            <CalendarCheck className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-medium">Conversa agendada</span>
            <span className="block text-xs text-muted">Qui, 14:30 · Google Meet</span>
          </span>
        </motion.div>
      </motion.div>

      {/* orçamento */}
      <motion.div
        initial={{ opacity: 0, x: 30, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: 1.35, duration: 0.9, ease }}
        className="absolute top-[30%] right-0 sm:-right-[8%]"
      >
        <motion.div {...float(1.5, 10)} className="glass ring-gradient w-52 rounded-2xl bg-bg/70 p-4">
          <span className="eyebrow flex items-center gap-1.5 !text-[10px]">
            <Sparkles className="size-3 text-purple" /> Seu orçamento
          </span>
          <span className="mt-2 block text-xl font-semibold tracking-tight">R$ 2.800 – 3.350</span>
          <span className="mt-1 block text-xs text-muted">Pronto em 2 a 3 semanas</span>
          <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.span
              initial={{ width: "0%" }}
              animate={{ width: "72%" }}
              transition={{ delay: 1.8, duration: 1.4, ease }}
              className="block h-full rounded-full bg-gradient-to-r from-blue via-purple to-pink"
            />
          </span>
        </motion.div>
      </motion.div>

      {/* segurança */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 0.9, ease }}
        className="absolute right-[2%] bottom-[-4%] sm:right-0"
      >
        <motion.div {...float(3, 6)} className="glass flex items-center gap-2 rounded-full bg-bg/70 py-1.5 pr-3.5 pl-1.5 text-xs">
          <span className="grid size-6 place-items-center rounded-full bg-blue/20 text-blue">
            <Check className="size-3.5" />
          </span>
          HTTPS · senhas com hash · LGPD
        </motion.div>
      </motion.div>
    </div>
  );
}
