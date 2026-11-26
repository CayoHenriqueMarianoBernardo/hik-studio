import { Aurora } from "@/components/site/chrome";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-4 text-center">
      <Aurora className="opacity-50" />
      <div className="relative">
        <p className="font-mono text-sm text-muted">erro 404</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-[-0.04em] md:text-6xl">
          Essa página <span className="font-serif font-normal italic text-gradient">não existe.</span>
        </h1>
        <p className="mt-4 text-muted">O link pode ter expirado ou sido digitado errado.</p>
        <ButtonLink href="/" className="mt-8">
          Voltar ao início
        </ButtonLink>
      </div>
    </main>
  );
}
