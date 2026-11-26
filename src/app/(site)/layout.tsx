import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { ScrollProgress, SmoothScroll } from "@/components/site/motion";
import { getSettings } from "@/server/services/catalog";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <SmoothScroll />
      <ScrollProgress />
      <SiteHeader />
      <main id="conteudo">{children}</main>
      <SiteFooter whatsapp={settings.whatsapp} />
    </>
  );
}
