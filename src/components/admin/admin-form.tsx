"use client";

import { Check, Loader2 } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { ActionResult } from "@/server/errors";
import { Alert, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

type Action = (prev: unknown, form: FormData) => Promise<ActionResult>;

/** Formulário do painel: envia via server action, mostra erros e um "Salvo" passageiro. */
export function AdminForm({
  action,
  children,
  submitLabel = "Salvar",
  className,
  resetOnSuccess,
  compact,
}: {
  action: Action;
  children: React.ReactNode;
  submitLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
  compact?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  // "Salvo" aparece para o resultado atual e some sozinho depois de alguns segundos
  const [dismissed, setDismissed] = useState<unknown>(null);
  const saved = !!state?.ok && dismissed !== state;
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.ok) return;
    if (resetOnSuccess) ref.current?.reset();
    const t = setTimeout(() => setDismissed(state), 2200);
    return () => clearTimeout(t);
  }, [state, resetOnSuccess]);

  const errors = state && !state.ok ? Object.values(state.fieldErrors ?? {}).flat().filter(Boolean) : [];

  return (
    <form
      ref={ref}
      // envio manual: com action={...} o React 19 limpa os campos e o usuário perde o que digitou se der erro
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className={cn("space-y-4", className)}
    >
      {children}
      {state && !state.ok && (
        <Alert>
          {state.error}
          {errors.length > 0 && (
            <span className="mt-1 block text-xs opacity-80">{[...new Set(errors)].join(" · ")}</span>
          )}
        </Alert>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit" size={compact ? "sm" : "md"} disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
        {saved && (
          <span className="flex items-center gap-1 text-sm text-green" role="status">
            <Check className="size-4" /> Salvo
          </span>
        )}
      </div>
    </form>
  );
}

export function ConfirmButton({ children, message = "Tem certeza?" }: { children: React.ReactNode; message?: string }) {
  return (
    <Button
      type="submit"
      variant="danger"
      size="sm"
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
