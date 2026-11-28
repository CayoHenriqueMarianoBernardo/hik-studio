"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarClock,
  CalendarDays,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Package,
  Tags,
  UserRound,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Início", icon: LayoutDashboard, count: "none" },
  { href: "/admin/agendamentos", label: "Conversas", icon: CalendarClock, count: "bookings" },
  { href: "/admin/orcamentos", label: "Orçamentos", icon: FileText, count: "quotes" },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays, count: "none" },
] as const;

const MORE = [
  { href: "/admin/pacotes", label: "Pacotes", icon: Package },
  { href: "/admin/precos", label: "Preços", icon: Tags },
  { href: "/admin/conta", label: "Minha conta e app", icon: UserRound },
];

const isActive = (path: string, href: string) => path === href || (href !== "/admin" && path.startsWith(`${href}/`));

/** Barra de abas no rodapé, estilo iOS. Só aparece em telas pequenas. */
export function TabBar({ counts }: { counts: { bookings: number; quotes: number } }) {
  const path = usePathname();
  // guarda em qual tela o menu foi aberto: trocou de tela, ele fecha sozinho
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const setOpen = (v: boolean) => setOpenAt(v ? path : null);
  const moreActive = MORE.some((m) => isActive(path, m.href));

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.button
              aria-label="Fechar menu"
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label="Mais opções"
              className="glass fixed inset-x-3 z-50 rounded-3xl bg-bg-2/95 p-2 lg:hidden"
              style={{ bottom: "calc(env(safe-area-inset-bottom) + 5.25rem)" }}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            >
              {MORE.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3.5",
                    isActive(path, href) ? "bg-white/[0.07] text-fg" : "text-muted active:bg-white/[0.05]",
                  )}
                >
                  <Icon className="size-5" /> {label}
                </Link>
              ))}
              <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-2xl px-4 py-3.5 text-muted active:bg-white/[0.05]">
                <ExternalLink className="size-5" /> Ver site
              </a>
              <form action={logoutAction} className="mt-1 border-t border-line pt-1">
                <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-danger active:bg-danger/10">
                  <LogOut className="size-5" /> Sair
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Painel"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/80 backdrop-blur-2xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          {TABS.map(({ href, label, icon: Icon, count }) => {
            const active = isActive(path, href);
            const n = count === "none" ? 0 : counts[count];
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                    active ? "text-fg" : "text-faint active:text-muted",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-glow"
                      className="absolute top-0 h-0.5 w-8 rounded-full bg-fg"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative">
                    <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} />
                    {n > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] leading-none font-semibold text-white tabular-nums">
                        {n > 99 ? "99+" : n}
                      </span>
                    )}
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              className={cn(
                "relative flex h-full w-full flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                open || moreActive ? "text-fg" : "text-faint",
              )}
            >
              {moreActive && !open && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-fg" />}
              {open ? <X className="size-[22px]" /> : <MoreHorizontal className="size-[22px]" />}
              Mais
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
