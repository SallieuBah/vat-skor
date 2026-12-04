import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { DemoNotice } from "@/components/DemoNotice";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "VAT Skor — Sanayi tesisleri için enerji performans notu",
  description: "Tesisinizi sektördeki benzerleriyle kıyaslayın, A'dan G'ye enerji notunuzu ve A'ya giden yol haritanızı görün.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-navy font-sans text-cream">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-white/10 px-6 py-6 text-center text-sm text-cream/60">
          <DemoNotice />
          <p className="mt-2">VAT Skor · VAT Enerji — Verimlilik Artırıcı Teknolojiler</p>
        </footer>
      </body>
    </html>
  );
}
