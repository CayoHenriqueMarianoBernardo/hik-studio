import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { getSettings } from "@/server/services/catalog";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <SiteHeader />
      <main id="conteudo">{children}</main>
      <SiteFooter whatsapp={settings.whatsapp} />
    </>
  );
}
