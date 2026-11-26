import { changePasswordAction } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/admin-form";
import { Card, CardTitle, PageHeader } from "@/components/admin/ui";
import { Field, Input } from "@/components/ui";
import { requireAdmin } from "@/server/auth/session";

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <>
      <PageHeader title="Minha conta" sub={`Você entra no painel com ${admin.email}.`} />
      <Card className="max-w-xl">
        <CardTitle sub="Ao trocar a senha, outros aparelhos conectados são desconectados.">Trocar senha</CardTitle>
        <AdminForm action={changePasswordAction} submitLabel="Trocar senha" resetOnSuccess>
          <Field label="Senha atual" name="pw-current">
            <Input id="pw-current" name="current" type="password" autoComplete="current-password" required />
          </Field>
          <Field label="Nova senha" name="pw-next" hint="Pelo menos 8 caracteres. Quanto mais longa, melhor.">
            <Input id="pw-next" name="next" type="password" autoComplete="new-password" minLength={8} required />
          </Field>
          <Field label="Repita a nova senha" name="pw-confirm">
            <Input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
          </Field>
        </AdminForm>
      </Card>
    </>
  );
}
