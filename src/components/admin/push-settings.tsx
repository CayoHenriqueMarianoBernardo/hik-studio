"use client";

import { Bell, BellOff, Loader2, Plus, Send, Share, Smartphone, Trash2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { removePushDeviceAction, subscribePushAction, testPushAction, unsubscribePushAction } from "@/app/actions/push";
import { Alert, Button } from "@/components/ui";
import { isStandalone } from "./app-shell";

type Device = { id: string; label: string; createdAt: string };
type Status = "loading" | "install" | "unsupported" | "denied" | "off" | "on";

function base64ToBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function deviceLabel() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android";
  if (/Mac/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  return "Navegador";
}

async function registration() {
  return (await navigator.serviceWorker.getRegistration("/admin")) ?? navigator.serviceWorker.register("/sw.js", { scope: "/admin" });
}

export function PushSettings({ publicKey, devices }: { publicKey: string; devices: Device[] }) {
  const [status, setStatus] = useState<Status>("loading");
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    (async () => {
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
      // no iPhone, push só existe com o app instalado na tela de início
      if (ios && !isStandalone()) return setStatus("install");
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setStatus("unsupported");
      if (Notification.permission === "denied") return setStatus("denied");
      const sub = await (await registration()).pushManager.getSubscription();
      setEndpoint(sub?.endpoint ?? null);
      setStatus(sub ? "on" : "off");
    })().catch(() => setStatus("unsupported"));
  }, []);

  const enable = () =>
    start(async () => {
      setMsg(null);
      try {
        // precisa vir direto do toque do usuário, senão o iOS recusa
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setStatus(permission === "denied" ? "denied" : "off");
          return;
        }
        const reg = await registration();
        await navigator.serviceWorker.ready;
        const sub =
          (await reg.pushManager.getSubscription()) ??
          (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64ToBytes(publicKey) }));
        const json = sub.toJSON();
        const r = await subscribePushAction({ endpoint: json.endpoint, keys: json.keys, label: deviceLabel() });
        if (!r.ok) throw new Error(r.error);
        setEndpoint(sub.endpoint);
        setStatus("on");
        setMsg({ tone: "success", text: "Pronto! Você vai ser avisado de cada orçamento e agendamento novo." });
      } catch (e) {
        setMsg({ tone: "danger", text: e instanceof Error && e.message ? e.message : "Não foi possível ativar." });
      }
    });

  const disable = () =>
    start(async () => {
      setMsg(null);
      const sub = await (await registration()).pushManager.getSubscription();
      await sub?.unsubscribe();
      if (endpoint) await unsubscribePushAction(endpoint);
      setEndpoint(null);
      setStatus("off");
    });

  const test = () =>
    start(async () => {
      const r = await testPushAction();
      setMsg(r.ok ? { tone: "success", text: "Enviada! Deve chegar em alguns segundos." } : { tone: "danger", text: r.error });
    });

  if (!publicKey) {
    return <Alert>Notificações desligadas no servidor: configure VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY.</Alert>;
  }

  return (
    <div className="space-y-5">
      {status === "loading" && <Loader2 className="size-5 animate-spin text-muted" />}

      {status === "install" && (
        <div className="space-y-4">
          <p className="text-sm text-muted">Instale o app para receber notificações e abrir o painel direto da tela de início:</p>
          <ol className="space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[0.07]"><Share className="size-4" /></span>
              Toque em <strong>Compartilhar</strong> na barra do Safari
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[0.07]"><Plus className="size-4" /></span>
              Escolha <strong>Adicionar à Tela de Início</strong>
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[0.07]"><Smartphone className="size-4" /></span>
              Abra o <strong>H.I.K</strong> pela tela de início e volte aqui
            </li>
          </ol>
        </div>
      )}

      {status === "unsupported" && <p className="text-sm text-muted">Este navegador não suporta notificações. No iPhone, use iOS 16.4 ou mais novo.</p>}

      {status === "denied" && (
        <p className="text-sm text-muted">
          As notificações foram bloqueadas. No iPhone: <strong>Ajustes → Notificações → H.I.K</strong> e ative “Permitir Notificações”.
        </p>
      )}

      {(status === "off" || status === "on") && (
        <div className="flex flex-wrap gap-3">
          {status === "off" ? (
            <Button onClick={enable} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : <Bell />} Ativar notificações neste aparelho
            </Button>
          ) : (
            <>
              <Button onClick={test} disabled={pending}>
                {pending ? <Loader2 className="animate-spin" /> : <Send />} Enviar teste
              </Button>
              <Button variant="glass" onClick={disable} disabled={pending}>
                <BellOff /> Desativar aqui
              </Button>
            </>
          )}
        </div>
      )}

      {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}

      {devices.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium tracking-wide text-faint uppercase">Aparelhos que recebem avisos</p>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {devices.map((d) => (
              <li key={d.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <Smartphone className="size-4 text-muted" />
                <span className="flex-1">
                  {d.label || "Aparelho"}
                  <span className="block text-xs text-faint">
                    desde {new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(d.createdAt))}
                  </span>
                </span>
                <button
                  aria-label={`Remover ${d.label || "aparelho"}`}
                  className="grid size-8 place-items-center rounded-full text-faint hover:bg-danger/10 hover:text-danger"
                  onClick={() => start(async () => void (await removePushDeviceAction(d.id)))}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
