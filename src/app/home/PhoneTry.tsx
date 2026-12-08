"use client";

import { motion } from "motion/react";
import { Download, Share, Smartphone, Wifi } from "lucide-react";
import { QrCode } from "@/components/QrCode";
import { useInstallPrompt } from "@/components/Pwa";

/** "Try it on your phone": QR to the site plus install-as-app instructions. */
export function PhoneTry() {
  const { canInstall, install } = useInstallPrompt();

  return (
    <div data-demo="phone" className="glass grid items-center gap-10 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-[1.2fr_auto]">
      <div>
        <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Telefonunda dene</p>
        <h2 className="mt-2 text-4xl font-bold sm:text-5xl">Kameranı aç, kodu okut.</h2>
        <p className="mt-4 max-w-xl text-xl text-cream/70">
          VAT Skor telefonda da çalışır ve uygulama gibi ana ekrana kurulabilir. Kurulduktan sonra zayıf bağlantıda da açılır.
        </p>

        <ol className="mt-8 space-y-4 text-lg">
          <Step icon={<Smartphone className="h-5 w-5" />} title="Kodu okut" text="Telefonun kamerasını QR koda tut, açılan bağlantıya dokun." />
          <Step
            icon={<Share className="h-5 w-5" />}
            title="Ana ekrana ekle"
            text="iPhone: Safari'de Paylaş → Ana Ekrana Ekle. Android: Chrome menüsü → Uygulamayı yükle."
          />
          <Step icon={<Wifi className="h-5 w-5" />} title="İstediğin yerde aç" text="Simgeye dokun; site tam ekran, uygulama gibi açılır." />
        </ol>

        {canInstall && (
          <button
            onClick={install}
            className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-accent px-6 py-3 font-display text-lg font-bold text-navy shadow-lg shadow-accent/30 transition hover:-translate-y-0.5"
          >
            <Download className="h-5 w-5" /> Bu cihaza kur
          </button>
        )}
      </div>

      {/* Phone with QR */}
      <motion.div
        initial={{ rotate: -8, y: 30, opacity: 0 }}
        whileInView={{ rotate: -4, y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 70, damping: 14 }}
        className="mx-auto w-64 animate-float"
      >
        <div className="rounded-[2.6rem] border border-cream/15 bg-gradient-to-b from-[#1b2c3d] to-[#0a1520] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)]">
          <div className="relative overflow-hidden rounded-[2rem] bg-white p-5">
            <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-black/15" />
            <div className="relative">
              <QrCode value="/" label="VAT Skor sitesinin QR kodu" />
              <span className="pointer-events-none absolute inset-x-0 h-1 animate-scan rounded-full bg-accent/80 shadow-[0_0_16px_4px_rgba(47,179,107,.5)]" />
            </div>
            <p className="mt-4 text-center font-display text-sm font-bold tracking-wider text-[#0c1a26]">VAT SKOR</p>
            <p className="text-center text-xs text-[#0c1a26]/55">vat-skor.netlify.app</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Step({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className="flex gap-4">
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">{icon}</span>
      <span>
        <span className="block font-bold">{title}</span>
        <span className="text-base text-cream/65">{text}</span>
      </span>
    </li>
  );
}
