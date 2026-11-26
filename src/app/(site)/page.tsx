import { Faq, FinalCta, Hero, Packages, Process, Projects, QuoteTeaser, Services, Statement } from "@/components/site/home";
import { BuildFilm, HorizontalShowcase, VelocityMarquee } from "@/components/site/showcase";
import { getActivePackages } from "@/server/services/catalog";

export const revalidate = 300;

export default async function HomePage() {
  const packages = await getActivePackages();
  return (
    <>
      <Hero />
      <VelocityMarquee />
      <Statement />
      <BuildFilm />
      <Services />
      <HorizontalShowcase />
      <QuoteTeaser />
      <Packages packages={packages} />
      <Projects />
      <Process />
      <Faq />
      <FinalCta />
    </>
  );
}
