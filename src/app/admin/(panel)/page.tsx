import Link from "next/link";
import { ArrowRight, CalendarClock, FileText, TrendingUp, Trophy } from "lucide-react";
import { Card, CardTitle, Empty, PageHeader, QUOTE_STATUS, StatusBadge, BOOKING_STATUS } from "@/components/admin/ui";
import { formatBRL, formatDateTime, formatLongDate, formatTime } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const now = new Date();
  const week = new Date(now.getTime() + 7 * 864e5);
  const monthAgo = new Date(now.getTime() - 30 * 864e5);

  const [upcoming, weekCount, newQuotes, quotes30, won, recentQuotes] = await Promise.all([
    db.booking.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { gte: now } },
      orderBy: { startsAt: "asc" },
      take: 6,
    }),
    db.booking.count({ where: { status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { gte: now, lt: week } } }),
    db.quote.count({ where: { status: "NEW" } }),
    db.quote.aggregate({ where: { createdAt: { gte: monthAgo } }, _count: true, _sum: { minCents: true } }),
    db.quote.aggregate({ where: { status: "WON" }, _count: true, _sum: { minCents: true } }),
    db.quote.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const stats = [
    { label: "Conversas nos próximos 7 dias", value: String(weekCount), icon: CalendarClock, color: "text-blue" },
    { label: "Orçamentos novos", value: String(newQuotes), icon: FileText, color: "text-purple" },
    { label: "Potencial em orçamentos (30 dias)", value: formatBRL(quotes30._sum.minCents ?? 0), icon: TrendingUp, color: "text-teal", hint: `${quotes30._count} orçamentos` },
    { label: "Projetos fechados", value: formatBRL(won._sum.minCents ?? 0), icon: Trophy, color: "text-green", hint: `${won._count} projetos` },
  ];

  return (
    <>
      <PageHeader title={`Olá, ${admin.name.split(" ")[0]}`} sub={formatLongDate(now)} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <s.icon className={`size-5 ${s.color}`} />
            <p className="mt-4 text-2xl font-semibold tracking-tight">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
            {s.hint && <p className="mt-0.5 text-xs text-faint">{s.hint}</p>}
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>Próximas conversas</CardTitle>
            <Link href="/admin/agendamentos" className="flex items-center gap-1 text-sm text-muted hover:text-fg">
              Todas <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <Empty>Nenhuma conversa marcada.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map((b) => (
                <li key={b.id} className="flex items-center gap-4 py-3">
                  <div className="w-16 shrink-0 text-center">
                    <p className="text-lg font-semibold tabular-nums">{formatTime(b.startsAt)}</p>
                    <p className="text-xs text-faint">{new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short" }).format(b.startsAt)}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{b.name}</p>
                    <p className="truncate text-sm text-muted">{b.projectType || "Projeto não informado"}</p>
                  </div>
                  <StatusBadge map={BOOKING_STATUS} status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>Orçamentos recentes</CardTitle>
            <Link href="/admin/orcamentos" className="flex items-center gap-1 text-sm text-muted hover:text-fg">
              Todos <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {recentQuotes.length === 0 ? (
            <Empty>Nenhum orçamento ainda. Divulgue o link /orcamento!</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {recentQuotes.map((q) => (
                <li key={q.id} className="flex items-center gap-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{q.name}</p>
                    <p className="truncate text-sm text-muted">
                      {formatBRL(q.minCents)} – {formatBRL(q.maxCents)} · {formatDateTime(q.createdAt)}
                    </p>
                  </div>
                  <StatusBadge map={QUOTE_STATUS} status={q.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
