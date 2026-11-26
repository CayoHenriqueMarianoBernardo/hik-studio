"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Número que "rola" até o novo valor. Escreve direto no DOM para não re-renderizar a cada quadro. */
export function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const el = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  // texto inicial fixo: o React nunca mais mexe nele, quem atualiza é a animação
  const [initial] = useState(value);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (reduce) {
      from.current = value;
      node.textContent = format(value);
      return;
    }
    const controls = animate(from.current, value, {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        from.current = v;
        node.textContent = format(v);
      },
    });
    return () => controls.stop();
  }, [value, reduce, format]);

  return (
    <span ref={el} className="tabular-nums">
      {format(initial)}
    </span>
  );
}
