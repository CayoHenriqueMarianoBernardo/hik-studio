import type { Settings } from "@/generated/prisma/client";
import { saveSettingsAction } from "@/app/actions/admin";
import { Field, Input } from "@/components/ui";
import { centsToInput } from "@/lib/utils";
import { AdminForm } from "./admin-form";

/**
 * As configurações são salvas juntas. Cada tela mostra só a sua parte;
 * o resto vai em campos ocultos com o valor atual.
 */
export function SettingsForm({ s, section }: { s: Settings; section: "agenda" | "precos" }) {
  const values: Record<string, string> = {
    whatsapp: s.whatsapp,
    contactEmail: s.contactEmail,
    meetingMinutes: String(s.meetingMinutes),
    minNoticeHours: String(s.minNoticeHours),
    maxDaysAhead: String(s.maxDaysAhead),
    includedPages: String(s.includedPages),
    extraPagePrice: centsToInput(s.extraPagePriceCents),
    extraPageDays: String(s.extraPageDays),
    rangeSpreadPercent: String(s.rangeSpreadPercent),
  };
  const shown =
    section === "agenda"
      ? ["whatsapp", "contactEmail", "meetingMinutes", "minNoticeHours", "maxDaysAhead"]
      : ["includedPages", "extraPagePrice", "extraPageDays", "rangeSpreadPercent"];

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <Field label={label} name={`set-${name}`} hint={hint}>
      <Input id={`set-${name}`} name={name} defaultValue={values[name]} required={name !== "contactEmail"} {...props} />
    </Field>
  );

  return (
    <AdminForm action={saveSettingsAction}>
      {Object.entries(values)
        .filter(([k]) => !shown.includes(k))
        .map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
      {section === "agenda" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {field("whatsapp", "WhatsApp (com DDI e DDD)", { inputMode: "tel" }, "Ex.: 5511981153590")}
          {field("contactEmail", "E-mail de contato", { type: "email" })}
          {field("meetingMinutes", "Duração da conversa (min)", { type: "number", min: 15, max: 180 })}
          {field("minNoticeHours", "Antecedência mínima (horas)", { type: "number", min: 0, max: 336 })}
          {field("maxDaysAhead", "Agenda aberta por (dias)", { type: "number", min: 1, max: 120 })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {field("includedPages", "Páginas incluídas no preço base", { type: "number", min: 1, max: 30 })}
          {field("extraPagePrice", "Preço por página extra (R$)", { inputMode: "decimal" })}
          {field("extraPageDays", "Dias a mais por página extra", { type: "number", min: 0, max: 30 })}
          {field("rangeSpreadPercent", "Largura da faixa de preço (%)", { type: "number", min: 0, max: 100 }, "Ex.: 20 mostra de R$ 1.000 a R$ 1.200")}
        </div>
      )}
    </AdminForm>
  );
}
