import { changePasswordAction } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/admin-form";
import { Card, CardTitle, PageHeader } from "@/components/admin/ui";
import { Field, Input } from "@/components/ui";
import { PushSettings } from "@/components/admin/push-settings";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { vapidPublicKey } from "@/server/push";

export default async function AccountPage() {
  const admin = await requireAdmin();
  const devices = await db.pushDevice.findMany({
    where: { userId: admin.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, label: true, createdAt: true },
  });
  return (
    <>
      <PageHeader title="Minha conta" sub={`Você entra no painel com ${admin.email}.`} />
      <Card className="mb-6 max-w-xl">
        <CardTitle sub="Receba um aviso no celular a cada orçamento, agendamento ou cancelamento.">App e notificações</CardTitle>
        <PushSettings
          publicKey={vapidPublicKey()}
          devices={devices.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() }))}
        />
      </Card>
      <Card className="max-w-xl">
        <CardTitle sub="Ao trocar a senha, outros aparelhos conectados são desconectados.">Trocar senha</CardTitle>
        <AdminForm action={changePasswordAction} submitLabel="Trocar senha" resetOnSuccess>
          <Field label="Senha atual" name="pw-current">
            <Input id="pw-current" name="current" type="password" autoComplete="current-password" required />
          </Field>
          <Field label="Nova senha" name="pw-next" hint="Pelo menos 12 caracteres. Quanto mais longa, melhor.">
            <Input id="pw-next" name="next" type="password" autoComplete="new-password" minLength={12} required />
          </Field>
          <Field label="Repita a nova senha" name="pw-confirm">
            <Input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} required />
          </Field>
        </AdminForm>
      </Card>
    </>
  );
}
