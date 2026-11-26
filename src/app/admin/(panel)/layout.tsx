import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/admin";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/site/chrome";
import { requireAdmin } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 z-30 border-b border-line bg-bg/85 px-4 py-4 backdrop-blur-xl lg:h-dvh lg:border-r lg:border-b-0 lg:px-4 lg:py-6">
        <div className="mb-4 flex items-center justify-between lg:mb-8 lg:px-2">
          <Logo />
          <form action={logoutAction} className="lg:hidden">
            <button className="grid size-9 place-items-center rounded-full text-muted hover:bg-white/[0.06] hover:text-fg" aria-label="Sair">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
        <AdminNav />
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
      <main className="min-w-0 px-4 py-8 md:px-8 lg:px-12 lg:py-10">{children}</main>
    </div>
  );
}
