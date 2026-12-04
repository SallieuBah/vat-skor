import type { Metadata } from "next";
import { DemoNotice } from "@/components/DemoNotice";
import { FacilityForm } from "./FacilityForm";

export const metadata: Metadata = { title: "Tesisini notla — VAT Skor" };

export default function DegerlendirPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-4xl font-bold sm:text-5xl">Tesisini notla</h1>
      <p className="mt-3 text-xl text-cream/75">
        Son 12 aylık verilerinizi girin. Tesisiniz sektördeki benzerleriyle kıyaslanıp A&apos;dan G&apos;ye notlanır.
      </p>
      <DemoNotice className="mt-4" />
      <div className="mt-10 rounded-2xl bg-navy-2 p-6 ring-1 ring-white/10 sm:p-10">
        <FacilityForm />
      </div>
    </div>
  );
}
