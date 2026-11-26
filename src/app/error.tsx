"use client";

import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="font-mono text-sm text-muted">algo deu errado</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Ops, tivemos um problema.</h1>
        <p className="mt-3 text-muted">Tente de novo em instantes.</p>
        <Button onClick={reset} className="mt-8">
          Tentar novamente
        </Button>
      </div>
    </main>
  );
}
