import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { MotionProvider } from "@/components/site/reveal";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "H.I.K · Sites sob medida", template: "%s · H.I.K" },
  description:
    "Sites e sistemas web sob medida, rápidos, bonitos e seguros. Monte seu orçamento na hora e agende uma conversa gratuita.",
  ...(process.env.APP_URL ? { metadataBase: new URL(process.env.APP_URL) } : {}),
  openGraph: {
    title: "H.I.K · Sites sob medida",
    description: "Monte seu orçamento na hora e agende uma conversa gratuita.",
    siteName: "H.I.K",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#050508", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`}>
      <body className="noise">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
