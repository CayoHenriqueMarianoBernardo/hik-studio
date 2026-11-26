import { icsFile } from "@/lib/calendar";
import { getBookingByToken } from "@/server/services/bookings";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const b = await getBookingByToken(token);
  if (!b || b.status === "CANCELLED") return new Response("Não encontrado", { status: 404 });
  const desc = b.meetingUrl ? `Link da reunião: ${b.meetingUrl}` : "O link da reunião chega pelo WhatsApp antes do horário.";
  return new Response(icsFile(b.id, b.startsAt, b.endsAt, desc, b.meetingUrl || undefined), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="conversa-hik.ics"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
