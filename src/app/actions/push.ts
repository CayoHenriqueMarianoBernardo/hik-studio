"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { type ActionResult } from "@/server/errors";
import { notifyAdmins, pendingCount } from "@/server/push";

const subscriptionSchema = z.object({
  endpoint: z.url().startsWith("https://").max(1000),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
  label: z.string().trim().max(60).default(""),
});

export async function subscribePushAction(input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Inscrição inválida." };
  const { endpoint, keys, label } = parsed.data;
  // o endpoint é único por aparelho: se já existia, só atualiza dono e chaves
  await db.pushDevice.upsert({
    where: { endpoint },
    create: { endpoint, p256dh: keys.p256dh, auth: keys.auth, label, userId: admin.id },
    update: { p256dh: keys.p256dh, auth: keys.auth, label, userId: admin.id },
  });
  revalidatePath("/admin/conta");
  return { ok: true };
}

export async function unsubscribePushAction(endpoint: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (typeof endpoint !== "string" || endpoint.length > 1000) return { ok: false, error: "Aparelho inválido." };
  await db.pushDevice.deleteMany({ where: { endpoint, userId: admin.id } });
  revalidatePath("/admin/conta");
  return { ok: true };
}

export async function removePushDeviceAction(id: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (typeof id !== "string" || id.length > 40) return { ok: false, error: "Aparelho inválido." };
  await db.pushDevice.deleteMany({ where: { id, userId: admin.id } });
  revalidatePath("/admin/conta");
  return { ok: true };
}

export async function testPushAction(): Promise<ActionResult> {
  const admin = await requireAdmin();
  const r = await notifyAdmins(
    { title: "Tudo certo por aqui ✓", body: "As notificações do app H.I.K estão funcionando.", url: "/admin", tag: "test" },
    admin.id,
  );
  if (r.total === 0) return { ok: false, error: "Nenhum aparelho inscrito. Ative as notificações primeiro." };
  if (r.sent === 0) return { ok: false, error: "Não foi possível entregar. Desative e ative de novo." };
  return { ok: true };
}

/** Número para o ícone do app, consultado quando o app volta para a tela. */
export async function badgeCountAction() {
  await requireAdmin();
  return pendingCount();
}
