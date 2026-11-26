import "server-only";
import { headers } from "next/headers";
import { sha256 } from "./tokens";

/**
 * IP do cliente. Na Vercel, x-vercel-forwarded-for e x-real-ip são definidos pela própria plataforma
 * (o visitante não consegue forjar). O x-forwarded-for fica por último porque pode vir montado pelo cliente.
 */
export async function clientIp() {
  const h = await headers();
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

/** Identificador anônimo do cliente (hash do IP) para rate limit. O IP não é armazenado. */
export async function clientFingerprint() {
  const ip = await clientIp();
  return sha256(`${ip}|${process.env.SESSION_SECRET ?? ""}`).slice(0, 32);
}
