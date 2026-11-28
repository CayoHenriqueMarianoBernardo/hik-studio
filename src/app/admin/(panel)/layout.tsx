import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/admin";
import { AdminNav } from "@/components/admin/admin-nav";
import { AppShell } from "@/components/admin/app-shell";
import { TabBar } from "@/components/admin/tab-bar";
import { Logo } from "@/components/site/chrome";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [quotes, bookings] = await Promise.all([
    db.quote.count({ where: { status: "NEW" } }),
    db.booking.count({ where: { status: "PENDING", startsAt: { gte: new Date() } } }),
  ]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside
        className="sticky top-0 z-30 border-b border-line bg-bg/85 px-4 pb-3 backdrop-blur-xl lg:h-dvh lg:border-r lg:border-b-0 lg:px-4 lg:py-6"
        style={{ paddingTop: "max(env(safe-area-inset-top), 0.75rem)" }}
      >
        <div className="flex items-center justify-between lg:mb-8 lg:px-2">
          <Logo />
          <form action={logoutAction} className="lg:hidden">
            <button className="grid size-9 place-items-center rounded-full text-muted hover:bg-white/[0.06] hover:text-fg" aria-label="Sair">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
        <div className="hidden lg:block">
          <AdminNav />
        </div>
        <div className="absolute inset-x-4 bottom-6 hidden space-y-1 lg:block">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-white/[0.04] hover:text-fg">
            <ExternalLink className="size-4" /> Ver site
          </Link>
          <form action={logoutAction}>
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-white/[0.04] hover:text-fg">
              <LogOut className="size-4" /> Sair
            </button>
          </form>
          <p className="truncate px-3 pt-2 text-xs text-faint">{admin.email}</p>
        </div>
      </aside>
      {/* no celular, espaço extra embaixo para a barra de abas + área do gesto do iPhone */}
      <main className="min-w-0 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-8 lg:px-12 lg:py-10">{children}</main>
      <TabBar counts={{ quotes, bookings }} />
      <AppShell badge={quotes + bookings} />
    </div>
  );
}
