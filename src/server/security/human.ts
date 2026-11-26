import "server-only";
import { createHmac } from "node:crypto";
import { safeEqual } from "./tokens";

/**
 * Defesas contra robôs nos formulários públicos, em camadas:
 *  1. trava de tempo assinada: o servidor carimba a hora em que entregou o formulário (HMAC);
 *     envio rápido demais (robô) ou velho demais (token reaproveitado) é recusado;
 *  2. Cloudflare Turnstile (CAPTCHA invisível), ativo quando TURNSTILE_SECRET_KEY existe;
 *  3. campo-armadilha e rate limit (nas actions).
 */

const MIN_FILL_MS = 2500;
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

function sign(value: string) {
  return createHmac("sha256", process.env.SESSION_SECRET ?? "").update(`form:${value}`).digest("base64url");
}

/** Carimbo para o formulário. Gere no servidor, na renderização da página. */
export function issueFormStamp(now = Date.now()) {
  const ts = String(now);
  return `${ts}.${sign(ts)}`;
}

export function checkFormStamp(stamp: unknown, now = Date.now()): boolean {
  if (typeof stamp !== "string" || stamp.length > 200) return false;
  const [ts, mac] = stamp.split(".");
  if (!ts || !mac || !/^\d{13}$/.test(ts) || !safeEqual(mac, sign(ts))) return false;
  const age = now - Number(ts);
  return age >= MIN_FILL_MS && age <= MAX_AGE_MS;
}

export const turnstileEnabled = () => !!process.env.TURNSTILE_SECRET_KEY;

/** Valida o token do Turnstile na Cloudflare. Sem chave configurada, a camada fica desligada. */
export async function verifyTurnstile(token: unknown, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (e) {
    // se a Cloudflare estiver fora, recusa (falha fechada): o visitante pode tentar de novo ou usar o WhatsApp
    console.error("turnstile", e);
    return false;
  }
}

export type HumanCheck = { stamp: unknown; turnstile: unknown; honeypot?: unknown };

/** Mensagem para o usuário quando a verificação falha, ou null se passou. */
export async function humanCheckError(input: HumanCheck, ip?: string): Promise<string | null> {
  if (typeof input.honeypot === "string" && input.honeypot.length > 0) return "Envio bloqueado.";
  if (!checkFormStamp(input.stamp)) return "Não deu para confirmar o envio. Recarregue a página e tente de novo.";
  if (!(await verifyTurnstile(input.turnstile, ip))) return "Confirme que você não é um robô e tente de novo.";
  return null;
}
