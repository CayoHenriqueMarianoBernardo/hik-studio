"use client";

import { Loader2 } from "lucide-react";
import { useActionState, useState } from "react";
import { cancelBookingAction } from "@/app/actions/public";
import { Alert, Button } from "@/components/ui";

export function CancelForm({ token }: { token: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState(cancelBookingAction, null);
  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="text-sm text-muted underline underline-offset-4 hover:text-danger">
        Não vou conseguir ir, quero cancelar
      </button>
    );
  }
  return (
    <form action={action} className="mx-auto max-w-sm space-y-3">
      <input type="hidden" name="token" value={token} />
      <p className="text-sm text-muted">Tem certeza? O horário fica livre para outra pessoa.</p>
      {state && !state.ok && <Alert>{state.error}</Alert>}
      <div className="flex justify-center gap-2">
        <Button type="submit" variant="danger" size="sm" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />} Sim, cancelar
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(false)}>
          Manter
        </Button>
      </div>
    </form>
  );
}
