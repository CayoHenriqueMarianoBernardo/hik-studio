"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Check, Lock, MousePointer2, Rocket } from "lucide-react";
import { cn } from "@/lib/utils";

/* ───────────────────── faixas que aceleram com a rolagem ───────────────────── */

function wrap(min: number, max: number, v: number) {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
}

function VelocityRow({ items, base, outline }: { items: string[]; base: number; outline?: boolean }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const skew = useTransform(smooth, [-2000, 0, 2000], [8, 0, -8]);
  const dir = useRef(1);
  const pos = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    let move = dir.current * base * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * Math.abs(f);
    x.set(x.get() + move);
  });

  return (
    <div className="flex overflow-hidden whitespace-nowrap">
      <motion.div style={{ x: pos, skewX: skew }} className="flex w-max">
        {[0, 1].map((k) => (
          <span key={k} aria-hidden={k === 1} className="flex shrink-0">
            {items.map((t) => (
              <span
                key={t}
                className={cn(
                  "flex items-center gap-8 pr-8 text-[clamp(2.6rem,7vw,6.5rem)] leading-none font-semibold tracking-[-0.05em]",
                  outline ? "text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.28)]" : "text-white/90",
                )}
              >
                {t}
                <span className="size-3 rounded-full bg-white/25 md:size-4" />
              </span>
            ))}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function VelocityMarquee() {
  return (
    <section aria-label="O que eu faço" className="relative space-y-3 overflow-hidden border-y border-line py-10 md:py-14 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <VelocityRow base={-2.2} items={["Landing pages", "Sites institucionais", "Lojas virtuais", "Sites de eventos"]} />
      <VelocityRow base={2.2} outline items={["Painel admin", "Agendamento online", "Venda de ingressos", "SEO técnico"]} />
    </section>
  );
}

/* ───────────────────── o filme: um site sendo criado ───────────────────── */

const SCENES = [
  { n: "01", t: "Briefing", d: "A gente conversa, eu anoto tudo e defino o objetivo do site." },
  { n: "02", t: "Wireframe", d: "A estrutura toma forma: o que vai onde, pensado para converter." },
  { n: "03", t: "Código", d: "Escrito à mão em Next.js e TypeScript. Rápido, seguro, sem template." },
  { n: "04", t: "No ar", d: "Design aplicado, domínio com HTTPS e seu painel pronto para usar." },
];

/** Digita um texto de acordo com a rolagem. */
function TypedText({ p, range, text, className }: { p: MotionValue<number>; range: [number, number]; text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const len = useTransform(p, range, [0, text.length], { clamp: true });
  useMotionValueEvent(len, "change", (v) => {
    if (ref.current) ref.current.textContent = text.slice(0, Math.round(v));
  });
  return <span ref={ref} className={className} />;
}

function Slide({ p, range, from, className, children }: { p: MotionValue<number>; range: [number, number]; from: "left" | "right" | "up"; className?: string; children?: React.ReactNode }) {
  const off = from === "left" ? -140 : from === "right" ? 140 : 0;
  const x = useTransform(p, range, [off, 0]);
  const y = useTransform(p, range, [from === "up" ? 60 : 0, 0]);
  const opacity = useTransform(p, range, [0, 1]);
  return (
    <motion.div style={{ x, y, opacity }} className={className}>
      {children}
    </motion.div>
  );
}

const CODE = [
  ["k", "export default ", "f", "function ", "n", "Home", "p", "() {"],
  ["p", "  ", "k", "return ", "p", "("],
  ["p", "    <", "t", "Hero ", "a", "title", "p", "=", "s", "\"Arquitetura que acolhe\"", "p", " />"],
  ["p", "    <", "t", "Projetos ", "a", "itens", "p", "={", "n", "obras", "p", "} />"],
  ["p", "    <", "t", "Agenda ", "a", "online", "p", " />"],
  ["p", "    <", "t", "Contato ", "a", "whatsapp", "p", " />"],
  ["p", "  );"],
  ["p", "}"],
];
const TONE: Record<string, string> = { k: "text-white/50", f: "text-white/50", n: "text-white", p: "text-white/70", t: "text-white", a: "text-white/55", s: "text-[#d2d2d7]" };

function CodeLine({ p, i, parts }: { p: MotionValue<number>; i: number; parts: string[] }) {
  const start = 0.47 + i * 0.022;
  const clip = useTransform(p, [start, start + 0.02], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);
  const chunks: [string, string][] = [];
  for (let j = 0; j < parts.length; j += 2) chunks.push([parts[j], parts[j + 1]]);
  return (
    <motion.div style={{ clipPath: clip }} className="flex whitespace-pre">
      <span className="mr-4 w-4 text-right text-white/20 select-none">{i + 1}</span>
      {chunks.map(([tone, txt], k) => (
        <span key={k} className={TONE[tone]}>{txt}</span>
      ))}
    </motion.div>
  );
}

export function BuildFilm() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [scene, setScene] = useState(0);
  useMotionValueEvent(p, "change", (v) => setScene(v < 0.2 ? 0 : v < 0.44 ? 1 : v < 0.7 ? 2 : 3));

  // camadas
  const briefOpacity = useTransform(p, [0.16, 0.22], [1, 0]);
  const wireOpacity = useTransform(p, [0.72, 0.8], [1, 0]);
  const codeX = useTransform(p, [0.42, 0.48, 0.66, 0.72], ["105%", "0%", "0%", "105%"]);
  const designOpacity = useTransform(p, [0.72, 0.8], [0, 1]);
  const designScale = useTransform(p, [0.72, 0.84], [1.06, 1]);
  const lock = useTransform(p, [0.78, 0.82], [0, 1]);
  const toastY = useTransform(p, [0.88, 0.93], [40, 0]);
  const toastO = useTransform(p, [0.88, 0.93], [0, 1]);
  const frameRotate = useTransform(p, [0, 0.12, 0.88, 1], [-8, 0, 0, 3]);
  const frameScale = useTransform(p, [0, 0.12, 0.9, 1], [0.88, 1, 1, 0.96]);
  const barW = useTransform(p, [0, 1], ["0%", "100%"]);
  // cursor que "usa" o site no final
  const curX = useTransform(p, [0.8, 0.88, 0.96], ["80%", "12%", "12%"]);
  const curY = useTransform(p, [0.8, 0.88, 0.96], ["88%", "55%", "55%"]);
  const curO = useTransform(p, [0.78, 0.81], [0, 1]);
  const clickScale = useTransform(p, [0.875, 0.885, 0.9], [1, 0.85, 1]);

  return (
    <section ref={ref} aria-label="Como um site nasce" className="relative h-[460vh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <div className="container-x grid w-full items-center gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          {/* legenda */}
          <div>
            <p className="eyebrow">Assista um site nascer</p>
            <div className="relative mt-5 h-[8.5rem] md:h-[11rem]">
              {SCENES.map((s, i) => (
                <motion.div
                  key={s.n}
                  initial={false}
                  animate={{ opacity: scene === i ? 1 : 0, y: scene === i ? 0 : scene > i ? -30 : 30, filter: scene === i ? "blur(0px)" : "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0"
                  aria-hidden={scene !== i}
                >
                  <p className="font-mono text-sm text-faint">{s.n} / 04</p>
                  <h2 className="mt-2 text-[clamp(2.4rem,5.5vw,4.5rem)] leading-none font-semibold tracking-[-0.05em]">{s.t}</h2>
                  <p className="mt-4 max-w-sm text-muted md:text-lg">{s.d}</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-6 hidden gap-2 lg:flex">
              {SCENES.map((s, i) => (
                <span key={s.n} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i <= scene ? "bg-white" : "bg-white/12")} />
              ))}
            </div>
            <div className="mt-6 h-px w-full bg-white/10 lg:hidden">
              <motion.div style={{ width: barW }} className="h-full bg-white" />
            </div>
          </div>

          {/* tela */}
          <div className="[perspective:1800px]">
            <motion.div
              style={{ rotateY: frameRotate, scale: frameScale }}
              className="relative overflow-hidden rounded-2xl border border-line-strong bg-bg-2 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9),0_0_0_1px_rgb(255_255_255/0.04)]"
            >
              {/* barra do navegador */}
              <div className="flex items-center gap-3 border-b border-line bg-bg-3/80 px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-white/15" />
                  <span className="size-2.5 rounded-full bg-white/15" />
                  <span className="size-2.5 rounded-full bg-white/15" />
                </div>
                <div className="flex h-7 flex-1 items-center gap-2 rounded-md bg-black/40 px-3 font-mono text-[11px] text-muted">
                  <motion.span style={{ opacity: lock }}>
                    <Lock className="size-3 text-green" />
                  </motion.span>
                  <TypedText p={p} range={[0.02, 0.12]} text="studiobruma.com.br" />
                  <span className="h-3.5 w-px animate-pulse bg-white/60" />
                </div>
              </div>

              <div className="relative aspect-[16/11] md:aspect-[16/10]">
                {/* 01 briefing */}
                <motion.div style={{ opacity: briefOpacity }} className="absolute inset-0 grid place-items-center p-6">
                  <div className="w-full max-w-md rounded-xl border border-line bg-black/30 p-5 font-mono text-[12px] leading-relaxed text-muted md:text-[13px]">
                    <p className="text-faint"># briefing.md</p>
                    <p className="mt-2 text-fg"><TypedText p={p} range={[0.03, 0.08]} text="Cliente: Studio Bruma, arquitetura" /></p>
                    <p><TypedText p={p} range={[0.08, 0.12]} text="Objetivo: atrair projetos residenciais" /></p>
                    <p><TypedText p={p} range={[0.12, 0.15]} text="Precisa: portfólio, agenda, WhatsApp" /></p>
                    <p><TypedText p={p} range={[0.15, 0.17]} text="Prazo: 14 dias úteis ✓" /></p>
                  </div>
                </motion.div>

                {/* 02 wireframe */}
                <motion.div style={{ opacity: wireOpacity }} className="absolute inset-0 p-4 md:p-6">
                  <div className="flex h-full flex-col gap-3">
                    <Slide p={p} range={[0.19, 0.24]} from="up" className="flex items-center justify-between">
                      <span className="h-3 w-20 rounded bg-white/15" />
                      <span className="flex gap-2">
                        <span className="h-3 w-10 rounded bg-white/10" />
                        <span className="h-3 w-10 rounded bg-white/10" />
                        <span className="h-3 w-14 rounded bg-white/20" />
                      </span>
                    </Slide>
                    <div className="grid flex-1 grid-cols-5 gap-3">
                      <Slide p={p} range={[0.22, 0.29]} from="left" className="col-span-3 flex flex-col justify-center gap-2.5 rounded-lg border border-dashed border-white/20 p-4">
                        <span className="h-4 w-4/5 rounded bg-white/20" />
                        <span className="h-4 w-3/5 rounded bg-white/20" />
                        <span className="mt-1 h-2 w-full rounded bg-white/10" />
                        <span className="h-2 w-5/6 rounded bg-white/10" />
                        <span className="mt-2 h-6 w-24 rounded-full bg-white/25" />
                      </Slide>
                      <Slide p={p} range={[0.25, 0.32]} from="right" className="col-span-2 rounded-lg border border-dashed border-white/20 bg-[repeating-linear-gradient(45deg,transparent,transparent_8px,rgb(255_255_255/0.04)_8px,rgb(255_255_255/0.04)_9px)]" />
                    </div>
                    <div className="grid h-[28%] grid-cols-3 gap-3">
                      {[0, 1, 2].map((i) => (
                        <Slide key={i} p={p} range={[0.3 + i * 0.03, 0.36 + i * 0.03]} from={i === 1 ? "up" : i === 0 ? "left" : "right"} className="rounded-lg border border-dashed border-white/20" />
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* 04 design final */}
                <motion.div style={{ opacity: designOpacity, scale: designScale }} className="absolute inset-0 overflow-hidden bg-[#0d0d0e]">
                  <div className="flex h-full flex-col p-4 md:p-6">
                    <div className="flex items-center justify-between text-[10px] text-white/60 md:text-xs">
                      <span className="font-serif text-sm text-white italic md:text-base">Studio Bruma</span>
                      <span className="flex gap-3 md:gap-4">
                        <span>Obras</span>
                        <span>Estúdio</span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-black">Agendar</span>
                      </span>
                    </div>
                    <div className="grid flex-1 grid-cols-5 items-center gap-3 md:gap-5">
                      <div className="col-span-3">
                        <p className="text-[9px] tracking-[0.25em] text-white/40 uppercase md:text-[10px]">Arquitetura residencial</p>
                        <p className="mt-2 text-[clamp(1rem,2.6vw,2.1rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-white">
                          Arquitetura <span className="font-serif font-normal italic">que acolhe.</span>
                        </p>
                        <p className="mt-2 hidden text-[11px] text-white/50 md:block">Casas pensadas para a vida real, do primeiro traço à chave na mão.</p>
                        <motion.span style={{ scale: clickScale }} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-medium text-black md:text-xs">
                          Agendar visita
                        </motion.span>
                      </div>
                      <div className="relative col-span-2 h-[78%] overflow-hidden rounded-lg bg-gradient-to-br from-[#3a3a3c] via-[#1c1c1e] to-[#0a0a0a]">
                        {/* "foto" de uma casa em traço */}
                        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
                          <path d="M14 70 L14 46 L46 24 L78 46 L78 70 Z" fill="rgb(255 255 255 / 0.06)" stroke="rgb(255 255 255 / 0.5)" strokeWidth="0.8" />
                          <path d="M30 70 L30 52 L44 52 L44 70 M54 50 H68 V60 H54 Z" fill="none" stroke="rgb(255 255 255 / 0.5)" strokeWidth="0.8" />
                          <path d="M0 70 H100" stroke="rgb(255 255 255 / 0.25)" strokeWidth="0.6" />
                          <circle cx="82" cy="20" r="7" fill="rgb(255 255 255 / 0.12)" />
                        </svg>
                      </div>
                    </div>
                    <div className="grid h-[22%] grid-cols-3 gap-2 md:gap-3">
                      {["Casa Ipê", "Casa Mar", "Loft 22"].map((t, i) => (
                        <div key={t} className="flex items-end rounded-md p-2 text-[9px] text-white/80 md:text-[11px]" style={{ background: `linear-gradient(160deg, rgb(255 255 255 / ${0.14 - i * 0.03}), rgb(255 255 255 / 0.02))` }}>
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>
                  <motion.div style={{ y: toastY, opacity: toastO }} className="absolute right-3 bottom-3 flex items-center gap-2 rounded-xl border border-white/15 bg-black/80 px-3 py-2 text-[11px] backdrop-blur md:right-5 md:bottom-5 md:text-xs">
                    <span className="grid size-5 place-items-center rounded-full bg-green text-black">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    Nova visita agendada · sex 10:00
                  </motion.div>
                  <motion.div style={{ left: curX, top: curY, opacity: curO }} className="pointer-events-none absolute">
                    <MousePointer2 className="size-5 fill-white text-black drop-shadow" />
                  </motion.div>
                </motion.div>

                {/* 03 editor de código desliza por cima */}
                <motion.div style={{ x: codeX }} className="absolute inset-y-0 right-0 w-full border-l border-line bg-[#0b0b0c]/95 backdrop-blur md:w-[78%]">
                  <div className="flex items-center gap-4 border-b border-line px-4 py-2 font-mono text-[11px] text-faint">
                    <span className="text-fg">page.tsx</span>
                    <span>layout.tsx</span>
                    <span className="ml-auto flex items-center gap-1.5"><Rocket className="size-3" /> next build</span>
                  </div>
                  <div className="space-y-1.5 p-4 font-mono text-[10.5px] md:p-5 md:text-[13px]">
                    {CODE.map((parts, i) => (
                      <CodeLine key={i} p={p} i={i} parts={parts} />
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────── galeria horizontal fixada ───────────────────── */

type Kind = "landing" | "inst" | "loja" | "agenda" | "evento" | "painel";
const KINDS: { k: Kind; t: string; d: string }[] = [
  { k: "landing", t: "Landing page", d: "Uma página, um objetivo: transformar visita em cliente." },
  { k: "inst", t: "Site institucional", d: "Sua empresa apresentada com a seriedade que ela tem." },
  { k: "loja", t: "Loja virtual", d: "Catálogo, carrinho e pagamento via PIX ou cartão." },
  { k: "agenda", t: "Agendamento", d: "Clientes marcam horário sozinhos. Você só aparece." },
  { k: "evento", t: "Eventos e ingressos", d: "Convites, confirmação, lotes, QR Code e check-in." },
  { k: "painel", t: "Painel admin", d: "Tudo do seu site num lugar só, sem depender de ninguém." },
];

function Mini({ k }: { k: Kind }) {
  const bar = "rounded bg-white/15";
  switch (k) {
    case "landing":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-2.5 text-center">
          <span className={cn(bar, "h-2 w-16")} />
          <span className="h-5 w-4/5 rounded bg-white/30" />
          <span className="h-5 w-3/5 rounded bg-white/30" />
          <span className="mt-2 h-8 w-28 rounded-full bg-white" />
        </div>
      );
    case "inst":
      return (
        <div className="grid h-full grid-cols-2 gap-3">
          <div className="flex flex-col justify-center gap-2">
            <span className="h-4 w-full rounded bg-white/30" />
            <span className="h-4 w-2/3 rounded bg-white/30" />
            <span className={cn(bar, "mt-2 h-2 w-full")} />
            <span className={cn(bar, "h-2 w-4/5")} />
          </div>
          <div className="rounded-lg bg-gradient-to-br from-white/25 to-white/5" />
        </div>
      );
    case "loja":
      return (
        <div className="grid h-full grid-cols-3 gap-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <div className="flex-1 rounded-md bg-white/[0.12]" />
              <span className={cn(bar, "h-1.5 w-3/4")} />
              <span className="h-1.5 w-1/3 rounded bg-white/40" />
            </div>
          ))}
        </div>
      );
    case "agenda":
      return (
        <div className="grid h-full grid-cols-7 gap-1.5">
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} className={cn("rounded-md", i === 17 ? "bg-white" : [3, 9, 12, 22].includes(i) ? "bg-white/35" : "bg-white/[0.07]")} />
          ))}
        </div>
      );
    case "evento":
      return (
        <div className="flex h-full items-center justify-center">
          <div className="w-36 rotate-[-6deg] rounded-xl border border-white/20 bg-white/[0.08] p-3">
            <span className="block h-3 w-20 rounded bg-white/40" />
            <span className={cn(bar, "mt-1.5 block h-2 w-12")} />
            <div className="my-3 border-t border-dashed border-white/25" />
            <div className="mx-auto grid size-14 grid-cols-4 gap-0.5 rounded bg-white p-1.5">
              {"1101011010110110".split("").map((c, i) => (
                <span key={i} className={c === "1" ? "bg-black" : ""} />
              ))}
            </div>
          </div>
        </div>
      );
    case "painel":
      return (
        <div className="grid h-full grid-cols-[1fr_3fr] gap-3">
          <div className="flex flex-col gap-2 rounded-lg bg-white/[0.06] p-2">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn("h-2 rounded", i === 0 ? "bg-white/50" : "bg-white/15")} />
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-8 rounded-md bg-white/[0.1]" />
              ))}
            </div>
            <div className="flex flex-1 items-end gap-1.5 rounded-lg bg-white/[0.04] p-2">
              {[40, 65, 45, 80, 60, 95, 70].map((h, i) => (
                <span key={i} className="flex-1 rounded-sm bg-white/50" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>
      );
  }
}

export function HorizontalShowcase() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dist = useRef(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      dist.current = Math.max(0, el.scrollWidth - window.innerWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const raw = useTransform(p, (v) => -v * dist.current);
  const x = useSpring(raw, { stiffness: 140, damping: 30, mass: 0.3 });
  const counter = useTransform(p, (v) => String(Math.min(KINDS.length, Math.floor(v * KINDS.length) + 1)).padStart(2, "0"));

  return (
    <section ref={ref} aria-label="O que eu construo" className="relative h-[380vh]">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="container-x mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">O que eu construo</p>
            <h2 className="mt-4 text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.045em]">
              Um site para cada <span className="text-gradient font-serif font-normal tracking-[-0.02em] italic">momento.</span>
            </h2>
          </div>
          <p className="hidden font-mono text-sm text-faint md:block">
            <motion.span>{counter}</motion.span> / {String(KINDS.length).padStart(2, "0")}
          </p>
        </div>
        <motion.div ref={track} style={{ x }} className="flex w-max gap-5 pr-[8vw] pl-[max(1.25rem,calc((100vw-80rem)/2+2rem))]">
          {KINDS.map((c, i) => (
            <article key={c.k} className="glass group relative flex h-[min(62svh,30rem)] w-[80vw] shrink-0 flex-col overflow-hidden rounded-3xl p-6 sm:w-[26rem] md:p-8">
              <div className="flex items-center justify-between font-mono text-xs text-faint">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span className="rounded-full border border-line px-2.5 py-0.5">{c.k === "painel" ? "incluso" : "sob medida"}</span>
              </div>
              <div className="my-6 flex-1 rounded-2xl border border-line bg-black/40 p-4 transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]">
                <Mini k={c.k} />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight">{c.t}</h3>
              <p className="mt-2 text-muted">{c.d}</p>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
