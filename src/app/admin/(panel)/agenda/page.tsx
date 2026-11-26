import { Trash2 } from "lucide-react";
import { addBlockedDateAction, addRuleAction, deleteBlockedDateAction, deleteRuleAction } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/admin-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { Card, CardTitle, Empty, PageHeader } from "@/components/admin/ui";
import { Field, Input, Select } from "@/components/ui";
import { minutesToHHMM, toDateKey } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { getSettings } from "@/server/services/catalog";

const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default async function AgendaPage() {
  await requireAdmin();
  const today = toDateKey(new Date());
  const [settings, rules, blocked] = await Promise.all([
    getSettings(),
    db.availabilityRule.findMany({ orderBy: [{ weekday: "asc" }, { startMinute: "asc" }] }),
    db.blockedDate.findMany({ where: { date: { gte: today } }, orderBy: { date: "asc" } }),
  ]);

  return (
    <>
      <PageHeader title="Agenda" sub="Quando os clientes podem marcar uma conversa com você." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="xl:col-span-2">
          <CardTitle sub="Horários de Brasília. Os horários livres são divididos pela duração da conversa.">Horários de atendimento</CardTitle>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {WEEKDAYS.map((name, wd) => {
              const list = rules.filter((r) => r.weekday === wd);
              return (
                <div key={name} className="rounded-xl border border-line p-3">
                  <p className="text-sm font-medium">{name}</p>
                  {list.length === 0 ? (
                    <p className="mt-2 text-xs text-faint">Sem atendimento</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {list.map((r) => (
                        <li key={r.id} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2 py-1 text-sm tabular-nums">
                          {minutesToHHMM(r.startMinute)}–{minutesToHHMM(r.endMinute)}
                          <form action={deleteRuleAction}>
                            <input type="hidden" name="id" value={r.id} />
                            <button className="text-faint hover:text-danger" aria-label={`Remover ${name} ${minutesToHHMM(r.startMinute)}`}>
                              <Trash2 className="size-3.5" />
                            </button>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-6 border-t border-line pt-6">
            <AdminForm action={addRuleAction} submitLabel="Adicionar horário" compact>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Dia" name="rule-weekday">
                  <Select id="rule-weekday" name="weekday" defaultValue="1" className="h-10">
                    {WEEKDAYS.map((n, i) => (
                      <option key={n} value={i}>{n}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Início" name="rule-start">
                  <Input id="rule-start" name="start" type="time" defaultValue="09:00" required className="h-10" />
                </Field>
                <Field label="Fim" name="rule-end">
                  <Input id="rule-end" name="end" type="time" defaultValue="12:00" required className="h-10" />
                </Field>
              </div>
            </AdminForm>
          </div>
        </Card>

        <Card>
          <CardTitle sub="Feriados, viagens, folgas: nesses dias ninguém consegue agendar.">Dias bloqueados</CardTitle>
          {blocked.length === 0 ? (
            <Empty>Nenhum dia bloqueado.</Empty>
          ) : (
            <ul className="mb-6 divide-y divide-line">
              {blocked.map((b) => (
                <li key={b.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span>
                    <span className="tabular-nums">{b.date.split("-").reverse().join("/")}</span>
                    {b.reason && <span className="ml-2 text-muted">· {b.reason}</span>}
                  </span>
                  <form action={deleteBlockedDateAction}>
                    <input type="hidden" name="id" value={b.id} />
                    <button className="text-faint hover:text-danger" aria-label="Desbloquear dia">
                      <Trash2 className="size-4" />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <AdminForm action={addBlockedDateAction} submitLabel="Bloquear dia" compact resetOnSuccess>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Data" name="blk-date">
                  <Input id="blk-date" name="date" type="date" min={today} required className="h-10" />
                </Field>
                <Field label="Motivo (opcional)" name="blk-reason">
                  <Input id="blk-reason" name="reason" placeholder="Feriado" className="h-10" />
                </Field>
              </div>
            </AdminForm>
          </div>
        </Card>

        <Card>
          <CardTitle sub="Duração das conversas e regras de agendamento.">Configurações</CardTitle>
          <SettingsForm s={settings} section="agenda" />
        </Card>
      </div>
    </>
  );
}
