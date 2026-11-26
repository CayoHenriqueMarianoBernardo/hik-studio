import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("glass rounded-2xl p-5 md:p-6", className)}>{children}</section>;
}

export function CardTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold">{children}</h2>
      {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-muted">{children}</p>;
}

export const BOOKING_STATUS = {
  PENDING: { label: "Pendente", tone: "blue" as const },
  CONFIRMED: { label: "Confirmado", tone: "green" as const },
  DONE: { label: "Concluído", tone: "neutral" as const },
  CANCELLED: { label: "Cancelado", tone: "pink" as const },
  NO_SHOW: { label: "Não veio", tone: "orange" as const },
};

export const QUOTE_STATUS = {
  NEW: { label: "Novo", tone: "purple" as const },
  CONTACTED: { label: "Em conversa", tone: "blue" as const },
  WON: { label: "Fechado", tone: "green" as const },
  LOST: { label: "Perdido", tone: "neutral" as const },
};

export function StatusBadge({ map, status }: { map: Record<string, { label: string; tone: Parameters<typeof Badge>[0]["tone"] }>; status: string }) {
  const s = map[status];
  return <Badge tone={s?.tone}>{s?.label ?? status}</Badge>;
}
