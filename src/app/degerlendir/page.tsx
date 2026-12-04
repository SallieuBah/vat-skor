import type { Metadata } from "next";
import { DemoNotice } from "@/components/DemoNotice";
import { Reveal } from "@/components/motion";
import { FacilityForm } from "./FacilityForm";

export const metadata: Metadata = { title: "Tesisini notla — VAT Skor" };

export default function DegerlendirPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
      <Reveal>
        <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Değerlendirme</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-6xl">Tesisini notla</h1>
        <p className="mt-4 max-w-3xl text-xl text-cream/70">
          Son 12 aylık verilerinizi girin. Notunuz sağda <strong className="text-cream">anında</strong> hesaplanır; ayrıntılı rapor ve
          yol haritası için &ldquo;Notumu hesapla&rdquo;ya basın.
        </p>
        <DemoNotice className="mt-5" />
      </Reveal>
      <div className="mt-10">
        <FacilityForm />
      </div>
    </div>
  );
}
