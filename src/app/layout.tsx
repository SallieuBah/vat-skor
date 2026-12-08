import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { DemoNotice } from "@/components/DemoNotice";
import { BrandMark } from "@/components/BrandMark";
import { Spotlight } from "@/components/Spotlight";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { ThemeSync } from "@/components/ThemeToggle";
import { PwaRegister } from "@/components/Pwa";
import { Presentation, PresentationButton } from "@/components/Presentation";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "VAT Skor — Sanayi tesisleri için enerji performans notu",
  description: "Tesisinizi sektördeki benzerleriyle kıyaslayın, A'dan G'ye enerji notunuzu ve A'ya giden yol haritanızı görün.",
  applicationName: "VAT Skor",
  appleWebApp: { capable: true, title: "VAT Skor", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c1a26" },
    { media: "(prefers-color-scheme: light)", color: "#eef3f7" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans text-cream">
        <SiteHeader />
        <Spotlight />
        <ThemeSync />
        <PwaRegister />
        <Presentation />
        <main className="relative z-10 flex-1">{children}</main>
        <footer className="no-print relative z-10 mt-16 border-t border-cream/10 px-6 py-10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-sm text-cream/60 md:flex-row">
            <div className="flex items-center gap-4">
              <BrandMark />
              <span>Sanayi tesisleri için enerji performans notu</span>
            </div>
            <div className="flex flex-col items-center gap-3 md:flex-row">
              <PresentationButton />
              <DemoNotice />
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
