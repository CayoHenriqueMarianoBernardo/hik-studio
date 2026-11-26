"use client";

import { MotionConfig, motion } from "motion/react";

/**
 * Respeita "reduzir movimento" do sistema: o motion pula translações e mantém só o fade.
 * Importante: nada de ramificar o `initial` por useReducedMotion, que difere entre servidor e
 * navegador e deixava o HTML do servidor preso em opacidade 0.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Aparece suavemente ao entrar na tela (abaixo da dobra). */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
