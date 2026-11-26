"use client";

import Lenis from "lenis";
import {
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/** Rolagem suave na página toda (desligada com "reduzir movimento"). */
export function SmoothScroll() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -80 } });
    let id = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, [reduce]);
  return null;
}

/** Card com luz e borda que seguem o mouse. */
export function Spotlight({ className, children, as: Tag = "div" }: { className?: string; children: React.ReactNode; as?: "div" | "article" | "li" }) {
  const ref = useRef<HTMLElement>(null);
  function move(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
    el.style.setProperty("--spot", "1");
  }
  return (
    <Tag
      ref={ref as never}
      onPointerMove={move}
      onPointerLeave={() => ref.current?.style.setProperty("--spot", "0")}
      className={cn("spotlight relative", className)}
    >
      {children}
    </Tag>
  );
}

/** Título que sobe palavra por palavra quando entra na tela. */
export function WordsReveal({ text, className, delay = 0, gradient }: { text: string; className?: string; delay?: number; gradient?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const words = text.split(" ");
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="-mr-[0.14em] -mb-[0.2em] inline-block overflow-hidden pr-[0.14em] pb-[0.2em] align-bottom">
          <motion.span
            // o gradiente vai em cada palavra: no pai ele não pinta filhos animados (camadas separadas)
            className={cn("inline-block", gradient && "text-gradient")}
            initial={{ y: "105%" }}
            animate={inView ? { y: "0%" } : undefined}
            transition={{ duration: 0.9, delay: delay + i * 0.05, ease }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Mockup que se endireita em 3D conforme a página rola (estilo apresentação de produto). */
export function ScrollTilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [26, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.35], [0.35, 1]);
  return (
    <div ref={ref} className={cn("[perspective:1600px]", className)}>
      <motion.div style={{ rotateX, scale, y, opacity, transformOrigin: "50% 100%" }}>{children}</motion.div>
    </div>
  );
}

function ScrollWord({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

/** Parágrafo que acende palavra por palavra durante a rolagem. */
export function ScrollTextReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrollWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
      ))}
    </p>
  );
}

/** Número que conta até o valor quando aparece. */
export function CountUp({ to, prefix = "", suffix = "", className }: { to: number; prefix?: string; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    const controls = animate(0, to, {
      duration: 1.6,
      ease,
      onUpdate: (v) => {
        el.textContent = `${prefix}${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, to, prefix, suffix]);
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {to}
      {suffix}
    </span>
  );
}

/** Linha que se desenha com a rolagem (passos do processo). */
export function ScrollLine({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.5"] });
  return (
    <div ref={ref} aria-hidden className={cn("h-px origin-left overflow-hidden bg-white/10", className)}>
      <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-gradient-to-r from-white/80 via-white/50 to-white/10" />
    </div>
  );
}

/** Indicador de leitura no topo da página. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const ref = useRef<HTMLDivElement>(null);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (ref.current) ref.current.style.transform = `scaleX(${v})`;
  });
  return <div ref={ref} aria-hidden className="fixed inset-x-0 top-0 z-[55] h-px origin-left scale-x-0 bg-white/70" />;
}
