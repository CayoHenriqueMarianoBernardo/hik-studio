"use client";

import { ArrowDown, Loader2, WifiOff, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { badgeCountAction } from "@/app/actions/push";
import { cn } from "@/lib/utils";

function setBadge(n: number) {
  const nav = navigator as Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
  if (!nav.setAppBadge) return;
  (n > 0 ? nav.setAppBadge(n) : nav.clearAppBadge?.())?.catch(() => {});
}

export function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const PULL_TRIGGER = 72;
const HINT_KEY = "hik-install-hint-dismissed";

/** No Safari do iPhone (ainda não instalado): convite discreto para instalar o app. */
function InstallHint() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(HINT_KEY) === "1";
    } catch {}
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende de APIs do navegador, só existe no cliente
    setShow(ios && !isStandalone() && !dismissed);
  }, []);
  if (!show) return null;
  const close = () => {
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {}
    setShow(false);
  };
  return (
    <div
      className="glass fixed inset-x-3 z-40 flex items-center gap-3 rounded-2xl bg-bg-2/95 p-3 pr-2 lg:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 4.75rem)" }}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-metal font-mono text-[11px] font-bold text-black">&lt;/&gt;</span>
      <Link href="/admin/conta" onClick={close} className="min-w-0 flex-1 text-sm">
        <span className="block font-medium">Instale o app H.I.K</span>
        <span className="block truncate text-muted">Tela de início + notificações. Toque para ver como.</span>
      </Link>
      <button onClick={close} aria-label="Dispensar" className="grid size-8 place-items-center rounded-full text-faint">
        <X className="size-4" />
      </button>
    </div>
  );
}

/**
 * Comportamentos de "app nativo" do painel:
 * registra o service worker, mantém o número no ícone, atualiza ao voltar para o app,
 * puxar-para-atualizar (no app instalado não existe botão de recarregar) e aviso offline.
 */
export function AppShell({ badge }: { badge: number }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [offline, setOffline] = useState(false);
  const [pull, setPull] = useState(0);
  const startY = useRef<number | null>(null);

  const refresh = useCallback(() => {
    startRefresh(() => router.refresh());
    badgeCountAction().then(setBadge, () => {});
  }, [router]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/admin", updateViaCache: "none" }).catch(() => {});
    }
  }, []);

  useEffect(() => setBadge(badge), [badge]);

  // voltou para o app depois de um tempo: dados frescos
  useEffect(() => {
    let hiddenAt = 0;
    const onVis = () => {
      if (document.visibilityState === "hidden") hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > 30_000) refresh();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [refresh]);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    const back = () => {
      update();
      refresh();
    };
    update();
    window.addEventListener("offline", update);
    window.addEventListener("online", back);
    return () => {
      window.removeEventListener("offline", update);
      window.removeEventListener("online", back);
    };
  }, [refresh]);

  // puxar para atualizar: só no app instalado (no Safari o navegador já faz isso)
  useEffect(() => {
    if (!isStandalone()) return;
    const onStart = (e: TouchEvent) => {
      startY.current = window.scrollY <= 0 ? e.touches[0].clientY : null;
    };
    const onMove = (e: TouchEvent) => {
      if (startY.current === null) return;
      const d = e.touches[0].clientY - startY.current;
      setPull(d > 0 ? Math.min(d * 0.5, PULL_TRIGGER * 1.4) : 0);
    };
    const onEnd = () => {
      setPull((p) => {
        if (p >= PULL_TRIGGER) {
          navigator.vibrate?.(10);
          refresh();
        }
        return 0;
      });
      startY.current = null;
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  }, [refresh]);

  const visible = pull > 8 || refreshing;
  const ready = pull >= PULL_TRIGGER;

  return (
    <>
      <div
        aria-hidden={!visible}
        className={cn(
          "pointer-events-none fixed inset-x-0 z-50 flex justify-center transition-opacity",
          visible ? "opacity-100" : "opacity-0",
          !pull && "transition-transform duration-300",
        )}
        style={{ top: "env(safe-area-inset-top)", transform: `translateY(${refreshing ? 56 : pull}px)` }}
      >
        <span className="glass grid size-10 place-items-center rounded-full bg-bg/80">
          {refreshing ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ArrowDown className={cn("size-4 transition-transform", ready && "rotate-180")} />
          )}
        </span>
      </div>

      <InstallHint />

      {offline && (
        <div
          role="status"
          className="fixed inset-x-0 z-50 mx-auto flex w-fit items-center gap-2 rounded-full bg-orange/15 px-4 py-2 text-sm text-orange backdrop-blur-xl"
          style={{ top: "calc(env(safe-area-inset-top) + 0.75rem)" }}
        >
          <WifiOff className="size-4" /> Sem conexão
        </div>
      )}
    </>
  );
}
