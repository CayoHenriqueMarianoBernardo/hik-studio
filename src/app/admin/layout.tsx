import type { Metadata, Viewport } from "next";

/** Tudo em /admin (inclusive o login) é o "app": instalável na tela de início do iPhone. */
export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · H.I.K" },
  manifest: "/pwa/manifest",
  appleWebApp: { capable: true, title: "H.I.K", statusBarStyle: "black-translucent" },
  icons: { apple: [{ url: "/pwa/icons/apple-touch-icon.png", sizes: "180x180" }] },
  robots: { index: false, follow: false },
};

// viewport-fit=cover libera a tela inteira; o CSS respeita o notch com env(safe-area-inset-*)
export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
