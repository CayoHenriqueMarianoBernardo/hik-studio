import type { QuoteOption } from "@/generated/prisma/client";
import { deleteQuoteOptionAction, saveQuoteOptionAction } from "@/app/actions/admin";
import { AdminForm, ConfirmButton } from "@/components/admin/admin-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { Card, CardTitle, PageHeader } from "@/components/admin/ui";
import { ICONS, OptionIcon } from "@/components/icon";
import { Badge, Field, Input, Select } from "@/components/ui";
import { centsToInput, formatBRL } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { getSettings } from "@/server/services/catalog";

type Kind = QuoteOption["kind"];

const GROUPS: { kind: Kind; title: string; sub: string }[] = [
  { kind: "BASE", title: "Tipos de site", sub: "O cliente escolhe um. Define o preço e o prazo base." },
  { kind: "ADDON", title: "Funcionalidades", sub: "O cliente marca várias. Cada uma soma preço e dias." },
  { kind: "URGENCY", title: "Prazos", sub: "Ajustam o total em % e o prazo em % do normal." },
];

function OptionForm({ o, kind }: { o?: QuoteOption; kind: Kind }) {
  const id = o?.id ?? `new-${kind}`;
  const urgency = kind === "URGENCY";
  return (
    <AdminForm action={saveQuoteOptionAction} submitLabel={o ? "Salvar" : "Adicionar"} compact resetOnSuccess={!o}>
      {o && <input type="hidden" name="id" value={o.id} />}
      <input type="hidden" name="kind" value={kind} />
      {urgency ? (
        <>
          <input type="hidden" name="price" value="0" />
          <input type="hidden" name="days" value="0" />
        </>
      ) : (
        <>
          <input type="hidden" name="pricePercent" value="0" />
          <input type="hidden" name="daysPercent" value="100" />
        </>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Nome" name={`ol-${id}`}>
          <Input id={`ol-${id}`} name="label" defaultValue={o?.label} required className="h-10" />
        </Field>
        <Field label="Descrição" name={`od-${id}`} className="lg:col-span-2">
          <Input id={`od-${id}`} name="description" defaultValue={o?.description} className="h-10" />
        </Field>
        <Field label="Ícone" name={`oi-${id}`}>
          <Select id={`oi-${id}`} name="icon" defaultValue={o?.icon ?? "sparkles"} className="h-10">
            {Object.keys(ICONS).map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </Select>
        </Field>
        {urgency ? (
          <>
            <Field label="Ajuste no preço (%)" name={`opp-${id}`} hint="35 = +35% · -10 = 10% off">
              <Input id={`opp-${id}`} name="pricePercent" type="number" min={-90} max={300} defaultValue={o?.pricePercent ?? 0} required className="h-10" />
            </Field>
            <Field label="Prazo (% do normal)" name={`odp-${id}`} hint="60 = entrega 40% mais rápida">
              <Input id={`odp-${id}`} name="daysPercent" type="number" min={10} max={300} defaultValue={o?.daysPercent ?? 100} required className="h-10" />
            </Field>
          </>
        ) : (
          <>
            <Field label="Preço (R$)" name={`op-${id}`}>
              <Input id={`op-${id}`} name="price" inputMode="decimal" defaultValue={centsToInput(o?.priceCents ?? 0)} required className="h-10" />
            </Field>
            <Field label="Dias úteis" name={`odd-${id}`}>
              <Input id={`odd-${id}`} name="days" type="number" min={0} defaultValue={o?.days ?? 0} required className="h-10" />
            </Field>
          </>
        )}
        <Field label="Ordem" name={`oo-${id}`}>
          <Input id={`oo-${id}`} name="sortOrder" type="number" min={0} defaultValue={o?.sortOrder ?? 50} required className="h-10" />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2.5 text-sm">
          <input type="checkbox" name="active" defaultChecked={o?.active ?? true} className="size-4 accent-purple" /> Ativa
        </label>
      </div>
    </AdminForm>
  );
}

export default async function PricesPage() {
  await requireAdmin();
  const [options, settings] = await Promise.all([
    db.quoteOption.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    getSettings(),
  ]);
  return (
    <>
      <PageHeader title="Preços do orçamento" sub="O que alimenta o configurador em /orcamento. Mudou aqui, muda no site na hora." />
      <div className="space-y-6">
        <Card>
          <CardTitle sub="Como as páginas extras e a faixa de preço são calculadas.">Regras gerais</CardTitle>
          <SettingsForm s={settings} section="precos" />
        </Card>
        {GROUPS.map((g) => (
          <Card key={g.kind}>
            <CardTitle sub={g.sub}>{g.title}</CardTitle>
            <div className="space-y-2">
              {options
                .filter((o) => o.kind === g.kind)
                .map((o) => (
                  <details key={o.id} className="group rounded-xl border border-line">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                      <OptionIcon name={o.icon} className="size-4 text-muted" />
                      <span className="flex-1 font-medium">{o.label}</span>
                      {!o.active && <Badge>Inativa</Badge>}
                      <span className="text-sm text-muted tabular-nums">
                        {g.kind === "URGENCY"
                          ? `${o.pricePercent > 0 ? "+" : ""}${o.pricePercent}% · prazo ${o.daysPercent}%`
                          : `${g.kind === "ADDON" ? "+ " : ""}${formatBRL(o.priceCents)} · ${o.days}d`}
                      </span>
                    </summary>
                    <div className="border-t border-line p-4">
                      <OptionForm o={o} kind={g.kind} />
                      <form action={deleteQuoteOptionAction} className="mt-3">
                        <input type="hidden" name="id" value={o.id} />
                        <ConfirmButton message={`Excluir "${o.label}"? Orçamentos já salvos não mudam.`}>Excluir</ConfirmButton>
                      </form>
                    </div>
                  </details>
                ))}
            </div>
            <div className="mt-5 rounded-xl border border-dashed border-line p-4">
              <p className="mb-3 text-sm font-medium">Nova opção</p>
              <OptionForm kind={g.kind} />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
