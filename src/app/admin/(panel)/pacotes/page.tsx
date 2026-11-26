import type { Package } from "@/generated/prisma/client";
import { deletePackageAction, savePackageAction } from "@/app/actions/admin";
import { AdminForm, ConfirmButton } from "@/components/admin/admin-form";
import { Card, CardTitle, PageHeader } from "@/components/admin/ui";
import { Badge, Field, Input, Textarea } from "@/components/ui";
import { centsToInput, formatBRL } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";

function PackageForm({ p }: { p?: Package }) {
  const id = p?.id ?? "new";
  return (
    <AdminForm action={savePackageAction} submitLabel={p ? "Salvar" : "Criar pacote"} resetOnSuccess={!p}>
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" name={`pn-${id}`}>
          <Input id={`pn-${id}`} name="name" defaultValue={p?.name} required />
        </Field>
        <Field label="Frase curta" name={`pt-${id}`}>
          <Input id={`pt-${id}`} name="tagline" defaultValue={p?.tagline} />
        </Field>
        <Field label="A partir de (R$)" name={`pp-${id}`}>
          <Input id={`pp-${id}`} name="fromPrice" inputMode="decimal" defaultValue={centsToInput(p?.fromPriceCents)} required />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Prazo (dias úteis)" name={`pd-${id}`}>
            <Input id={`pd-${id}`} name="deliveryDays" type="number" min={1} defaultValue={p?.deliveryDays ?? 14} required />
          </Field>
          <Field label="Ordem" name={`po-${id}`}>
            <Input id={`po-${id}`} name="sortOrder" type="number" min={0} defaultValue={p?.sortOrder ?? 0} required />
          </Field>
        </div>
      </div>
      <Field label="O que inclui (um item por linha)" name={`pf-${id}`}>
        <Textarea id={`pf-${id}`} name="features" defaultValue={p?.features.join("\n")} rows={5} />
      </Field>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="highlighted" defaultChecked={p?.highlighted} className="size-4 accent-purple" /> Destacar como “mais escolhido”
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="active" defaultChecked={p?.active ?? true} className="size-4 accent-purple" /> Visível no site
        </label>
      </div>
    </AdminForm>
  );
}

export default async function PackagesPage() {
  await requireAdmin();
  const packages = await db.package.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return (
    <>
      <PageHeader title="Pacotes" sub="Os planos que aparecem na página inicial, com preço “a partir de”." />
      <div className="space-y-4">
        {packages.map((p) => (
          <Card key={p.id}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                <span className="flex-1">
                  <span className="text-lg font-semibold">{p.name}</span>
                  <span className="ml-3 text-muted">a partir de {formatBRL(p.fromPriceCents)}</span>
                </span>
                {p.highlighted && <Badge tone="purple">Destaque</Badge>}
                {!p.active && <Badge>Oculto</Badge>}
                <span className="text-sm text-muted group-open:hidden">Editar</span>
              </summary>
              <div className="mt-6 border-t border-line pt-6">
                <PackageForm p={p} />
                <form action={deletePackageAction} className="mt-4 border-t border-line pt-4">
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmButton message={`Excluir o pacote ${p.name}?`}>Excluir pacote</ConfirmButton>
                </form>
              </div>
            </details>
          </Card>
        ))}
        <Card>
          <CardTitle>Novo pacote</CardTitle>
          <PackageForm />
        </Card>
      </div>
    </>
  );
}
