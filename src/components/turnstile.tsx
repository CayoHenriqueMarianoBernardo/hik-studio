"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    s.onerror = () => {
      loading = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * CAPTCHA invisível da Cloudflare. Só aparece quando o visitante parece suspeito.
 * Coloca o token num campo oculto "turnstile" dentro do formulário.
 * `resetKey`: mude o valor após cada envio (o token só vale uma vez).
 */
export function Turnstile({ resetKey }: { resetKey?: unknown }) {
  const el = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);

  useEffect(() => {
    if (!SITE_KEY || !el.current) return;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !el.current || id.current) return;
        id.current = api.render(el.current, {
          sitekey: SITE_KEY,
          theme: "dark",
          appearance: "interaction-only",
          "response-field-name": "turnstile",
          language: "pt-br",
        });
      })
      .catch(() => {
        /* sem o script, o servidor recusa o envio e mostra a mensagem */
      });
    return () => {
      cancelled = true;
      if (id.current) window.turnstile?.remove(id.current);
      id.current = null;
    };
  }, []);

  useEffect(() => {
    if (resetKey && id.current) window.turnstile?.reset(id.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return <div ref={el} className="empty:hidden [&>div]:mx-auto" />;
}
