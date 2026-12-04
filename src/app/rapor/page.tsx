import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, FileQuestion } from "lucide-react";
import { fromSearchParams } from "@/lib/reportParams";
import { validateInput } from "@/lib/scoring";
import { ReportView } from "./ReportView";

export const metadata: Metadata = { title: "Enerji performans raporu — VAT Skor" };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default function RaporPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<p className="px-6 py-32 text-center text-2xl text-cream/70">Rapor hazırlanıyor…</p>}>
      <ReportLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ReportLoader({ searchParams }: { searchParams: SP }) {
  const input = fromSearchParams(await searchParams);
  if (!input || validateInput(input).length > 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center">
        <FileQuestion className="mx-auto h-16 w-16 text-cream/40" />
        <h1 className="mt-6 text-4xl font-bold">Rapor bulunamadı</h1>
        <p className="mt-4 text-xl text-cream/70">Rapor oluşturmak için önce tesis verilerini girin.</p>
        <Link
          href="/degerlendir"
          className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-accent px-8 py-4 font-display text-xl font-bold text-navy"
        >
          Tesisini notla <ArrowRight className="h-6 w-6" />
        </Link>
      </div>
    );
  }
  return <ReportView input={input} />;
}
