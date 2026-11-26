import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { whatsappLink } from "@/lib/utils";
import { ButtonLink } from "../ui";
import { MobileMenu } from "./mobile-menu";

export const NAV = [
  { href: "/#servicos", label: "Serviços" },
  { href: "/#pacotes", label: "Pacotes" },
  { href: "/#projetos", label: "Projetos" },
  { href: "/#processo", label: "Processo" },
  { href: "/orcamento", label: "Orçamento" },
];

/** Manchas de cor desfocadas no fundo, no espírito do papel de parede do macOS. */
export function Aurora({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] ${className}`}>
      <div className="absolute -top-56 left-1/2 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-white/[0.09] blur-[120px]" />
      <div className="absolute top-10 right-[-12%] size-[30rem] animate-drift rounded-full bg-white/[0.04] blur-[120px] [animation-delay:-8s]" />
      <div className="absolute top-[18rem] left-[-10%] size-[26rem] animate-drift rounded-full bg-white/[0.035] blur-[120px] [animation-delay:-16s]" />
      <div className="grid-bg absolute inset-0" />
    </div>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="H.I.K, página inicial">
      <span className="relative grid size-8 place-items-center overflow-hidden rounded-[10px] bg-metal font-mono text-[11px] font-bold text-black shadow-[0_6px_24px_-8px_rgb(255_255_255/0.5)]">
        <span className="absolute inset-x-0 top-0 h-1/2 bg-white/30" />
        &lt;/&gt;
      </span>
      <span className="font-mono text-sm font-semibold tracking-[0.2em] text-fg">H.I.K</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <div className="glass mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pr-2 pl-4 md:pl-5">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-full px-3.5 py-2 text-sm text-muted transition-colors hover:bg-white/[0.05] hover:text-fg"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ButtonLink href="/agendar" size="sm" className="hidden sm:inline-flex">
            Agendar conversa
          </ButtonLink>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ whatsapp }: { whatsapp: string }) {
  return (
    <footer className="relative border-t border-line">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Sites e sistemas web sob medida, feitos por um dev que estuda cibersegurança. Bonito por fora, sólido por dentro.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-4">Navegar</p>
          <ul className="space-y-2.5 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-muted transition-colors hover:text-fg">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Contato</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href={whatsappLink(whatsapp, "Olá! Vim pelo site e quero conversar sobre um projeto.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-fg">
                WhatsApp <ArrowUpRight className="size-3.5" />
              </a>
            </li>
            <li>
              <a href="https://github.com/CayoHenriqueMarianoBernardo" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-fg">
                GitHub <ArrowUpRight className="size-3.5" />
              </a>
            </li>
            <li>
              <Link href="/agendar" className="text-muted hover:text-fg">
                Agendar conversa
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-col justify-between gap-2 border-t border-line py-6 text-xs text-faint sm:flex-row">
        <p>© {new Date().getFullYear()} H.I.K · Cayo Henrique · São Paulo</p>
        <p className="font-mono">feito à mão, com Next.js + muito café</p>
      </div>
    </footer>
  );
}
