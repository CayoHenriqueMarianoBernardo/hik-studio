"use client";

import { Loader2, LogIn } from "lucide-react";
import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions/admin";
import { Turnstile } from "@/components/turnstile";
import { Alert, Button, Input, Label } from "@/components/ui";

export function LoginForm({ stamp }: { stamp: string }) {
  const [state, action, pending] = useActionState(loginAction, null);
  // o React 19 limpa o formulário após cada envio; o e-mail fica guardado para a próxima tentativa
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="stamp" value={stamp} />
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="password">Senha</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <Turnstile resetKey={state} />
      {state && !state.ok && <Alert>{state.error}</Alert>}
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <LogIn />} Entrar
      </Button>
    </form>
  );
}
