import { Faq, FinalCta, Hero, Marquee, Packages, Process, Projects, QuoteTeaser, Services } from "@/components/site/home";
import { getActivePackages } from "@/server/services/catalog";

export const revalidate = 300;

export default async function HomePage() {
  const packages = await getActivePackages();
  return (
    <>
      <Hero />
      <Marquee />
      <Services />
      <QuoteTeaser />
      <Packages packages={packages} />
      <Projects />
      <Process />
      <Faq />
      <FinalCta />
    </>
  );
}
