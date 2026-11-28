import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/**
 * Manifesto do app do painel. Fica fora de /admin para o proxy não exigir login ao baixá-lo,
 * e só é referenciado pelas páginas do painel (o site público não vira "instalável").
 */
export function GET() {
  const manifest: MetadataRoute.Manifest = {
    id: "/admin",
    name: "H.I.K Painel",
    short_name: "H.I.K",
    description: "Orçamentos, agendamentos e agenda da H.I.K no seu bolso.",
    lang: "pt-BR",
    start_url: "/admin",
    scope: "/admin",
    display: "standalone",
    orientation: "portrait",
    background_color: "#000000",
    theme_color: "#000000",
    categories: ["business", "productivity"],
    icons: [
      { src: "/pwa/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Agendamentos", url: "/admin/agendamentos" },
      { name: "Orçamentos", url: "/admin/orcamentos" },
      { name: "Agenda", url: "/admin/agenda" },
    ],
  };
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json" } });
}
