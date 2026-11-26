import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aurora, Logo } from "@/components/site/chrome";
import { getCurrentAdmin } from "@/server/auth/session";
import { issueFormStamp } from "@/server/security/human";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-4">
      <Aurora className="opacity-60" />
      <div className="glass relative w-full max-w-sm rounded-3xl bg-bg/60 p-8">
        <Logo />
        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Painel</h1>
        <p className="mt-1 text-sm text-muted">Entre para ver agendamentos e orçamentos.</p>
        <LoginForm stamp={issueFormStamp()} />
      </div>
    </main>
  );
}
