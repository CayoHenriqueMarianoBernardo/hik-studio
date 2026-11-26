import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { updateQuoteAction } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/admin-form";
import { Card, Empty, PageHeader, QUOTE_STATUS, StatusBadge } from "@/components/admin/ui";
import { Field, Select, Textarea } from "@/components/ui";
import { describeDays } from "@/lib/quote";
import { cn, formatBRL, formatDateTime, whatsappLink } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import type { QuoteSnapshot } from "@/server/services/quotes";

const FILTERS = [{ key: "", label: "Todos" }, ...Object.entries(QUOTE_STATUS).map(([key, v]) => ({ key, label: v.label }))];

export default async function QuotesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status = "" } = await searchParams;
  const valid = status in QUOTE_STATUS ? (status as keyof typeof QUOTE_STATUS) : undefined;
  const quotes = await db.quote.findMany({
    where: valid ? { status: valid } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { bookings: true } } },
  });

  return (
    <>
      <PageHeader title="Orçamentos" sub="Tudo que os visitantes montaram no configurador." />
      <div className="mb-6 flex w-fit flex-wrap gap-1 rounded-full border border-line p-1 text-sm">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key ? `/admin/orcamentos?status=${f.key}` : "/admin/orcamentos"}
            className={cn("rounded-full px-4 py-1.5", status === f.key ? "bg-white/[0.08] text-fg" : "text-muted hover:text-fg")}
          >
            {f.label}
          </Link>
        ))}
      </div>
      {quotes.length === 0 ? (
        <Empty>Nenhum orçamento {valid ? "com esse status" : "ainda"}.</Empty>
      ) : (
        <div className="space-y-4">
          {quotes.map((q) => {
            const s = q.snapshot as unknown as QuoteSnapshot;
            const msg = `Olá, ${q.name.split(" ")[0]}! Aqui é o Cayo, da H.I.K. Vi o orçamento que você montou (${s.base}) e queria conversar sobre ele.`;
            return (
              <Card key={q.id}>
                <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-xl font-medium">{q.name}</p>
                      <StatusBadge map={QUOTE_STATUS} status={q.status} />
                      {q._count.bookings > 0 && <span className="text-xs text-green">agendou conversa</span>}
                    </div>
                    <p className="mt-1 text-sm text-faint">{formatDateTime(q.createdAt)}</p>
                    <p className="mt-4 text-2xl font-semibold tracking-tight">
                      {formatBRL(q.minCents)} – {formatBRL(q.maxCents)} <span className="text-base font-normal text-muted">· {describeDays(q.days)}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {s.lines.map((l) => (
                        <span key={l.label} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{l.label}</span>
                      ))}
                      <span className="rounded-full border border-orange/30 px-2.5 py-0.5 text-xs text-orange">{s.urgency}</span>
                    </div>
                    {q.notes && <p className="mt-3 rounded-xl bg-white/[0.03] p-3 text-sm whitespace-pre-wrap">{q.notes}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a href={`mailto:${q.email}`} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted hover:text-fg">
                        <Mail className="size-4" /> {q.email}
                      </a>
                      {q.whatsapp && (
                        <a
                          href={whatsappLink(q.whatsapp.length <= 11 ? `55${q.whatsapp}` : q.whatsapp, msg)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-green/15 px-4 py-2 text-sm text-green hover:bg-green/25"
                        >
                          <MessageCircle className="size-4" /> WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                  <AdminForm action={updateQuoteAction} compact className="rounded-xl border border-line p-4">
                    <input type="hidden" name="id" value={q.id} />
                    <Field label="Status" name={`qs-${q.id}`}>
                      <Select id={`qs-${q.id}`} name="status" defaultValue={q.status} className="h-10">
                        {Object.entries(QUOTE_STATUS).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Anotações" name={`qn-${q.id}`}>
                      <Textarea id={`qn-${q.id}`} name="adminNotes" defaultValue={q.adminNotes} rows={3} className="min-h-20" />
                    </Field>
                  </AdminForm>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
