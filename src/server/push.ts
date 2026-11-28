import "server-only";
import webpush from "web-push";
import { db } from "./db";

/** Chave pública VAPID (vai para o navegador inscrever o aparelho). Vazia = push desligado. */
export function vapidPublicKey() {
  return process.env.VAPID_PUBLIC_KEY?.trim() ?? "";
}

let configured = false;
function configure() {
  const pub = vapidPublicKey();
  const priv = process.env.VAPID_PRIVATE_KEY?.trim() ?? "";
  if (!pub || !priv) return false;
  if (!configured) {
    // o "subject" identifica o remetente para os serviços de push (Apple, Google, Mozilla)
    const subject = process.env.APP_URL?.startsWith("https://") ? process.env.APP_URL : "mailto:admin@localhost";
    webpush.setVapidDetails(subject, pub, priv);
    configured = true;
  }
  return true;
}

/** Itens que pedem atenção: viram o número no ícone do app. */
export async function pendingCount() {
  const [quotes, bookings] = await Promise.all([
    db.quote.count({ where: { status: "NEW" } }),
    db.booking.count({ where: { status: "PENDING", startsAt: { gte: new Date() } } }),
  ]);
  return quotes + bookings;
}

export type PushMessage = { title: string; body: string; url: string; tag?: string };

/** Envia para todos os aparelhos inscritos (ou só os de um usuário). Nunca lança erro. */
export async function notifyAdmins(msg: PushMessage, userId?: string) {
  try {
    if (!configure()) return { sent: 0, total: 0 };
    const devices = await db.pushDevice.findMany({ where: userId ? { userId } : undefined });
    if (devices.length === 0) return { sent: 0, total: 0 };
    const payload = JSON.stringify({ ...msg, badge: await pendingCount() });

    const results = await Promise.allSettled(
      devices.map((d) =>
        webpush.sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, payload, {
          TTL: 60 * 60 * 24,
          urgency: "high",
        }),
      ),
    );

    // 404/410: o aparelho desinstalou o app ou revogou a permissão — limpa a inscrição
    const status = (r: PromiseSettledResult<unknown>) =>
      r.status === "rejected" ? ((r.reason as { statusCode?: number })?.statusCode ?? 0) : 200;
    const gone = devices.filter((_, i) => [404, 410].includes(status(results[i])));
    if (gone.length) await db.pushDevice.deleteMany({ where: { id: { in: gone.map((d) => d.id) } } });

    const failed = results.filter((r) => r.status === "rejected" && ![404, 410].includes(status(r)));
    if (failed.length) console.error("push", failed.map((r) => (r as PromiseRejectedResult).reason));
    return { sent: results.filter((r) => r.status === "fulfilled").length, total: devices.length };
  } catch (e) {
    console.error("push", e);
    return { sent: 0, total: 0 };
  }
}
