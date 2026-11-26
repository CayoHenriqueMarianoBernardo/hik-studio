"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, CalendarDays, FileText, LayoutDashboard, Package, Tags, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Visão geral", icon: LayoutDashboard },
  { href: "/admin/agendamentos", label: "Agendamentos", icon: CalendarClock },
  { href: "/admin/orcamentos", label: "Orçamentos", icon: FileText },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/admin/pacotes", label: "Pacotes", icon: Package },
  { href: "/admin/precos", label: "Preços", icon: Tags },
  { href: "/admin/conta", label: "Minha conta", icon: UserRound },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Painel" className="-mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-col lg:overflow-visible">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        // compara por segmento: "/admin/agenda" não pode acender em "/admin/agendamentos"
        const active = path === href || (href !== "/admin" && path.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
              active ? "bg-white/[0.07] text-fg" : "text-muted hover:bg-white/[0.04] hover:text-fg",
            )}
          >
            <Icon className={cn("size-4", active && "text-fg")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
