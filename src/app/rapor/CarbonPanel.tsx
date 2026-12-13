"use client";

import { Globe2, Info } from "lucide-react";
import { useState } from "react";
import { CARBON, CBAM_SCOPE } from "@/config/benchmarks";
import type { ScoreResult } from "@/lib/scoring";
import { carbonCostTl } from "@/lib/scoring/finance";
import { fmt } from "@/lib/format";
import { CountUp } from "@/components/motion";
import { useDemoAction } from "@/lib/demoBus";

const COVERAGE_STYLE = {
  kapsamda: "bg-grade-g/15 text-grade-g border-grade-g/40",
  kısmen: "bg-orange/15 text-orange border-orange/40",
  "kapsam dışı": "bg-cream/10 text-cream/75 border-cream/20",
} as const;

/** "What would a carbon price cost us?" for the EU-exported share. */
export function CarbonPanel({ r, savedTCo2 }: { r: ScoreResult; savedTCo2: number }) {
  const [share, setShare] = useState(Math.round(CARBON.defaultEuExportShare * 100));
  const [price, setPrice] = useState<number>(CARBON.euroPerTCo2);
  const scope = CBAM_SCOPE[r.input.sector];

  useDemoAction((a) => {
    if (a.type === "carbon-share") setShare(a.share);
  });

  const now = carbonCostTl(r.totalTCo2, share / 100, price);
  const after = carbonCostTl(Math.max(0, r.totalTCo2 - savedTCo2), share / 100, price);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-6">
        <div className={`rounded-2xl border p-4 ${COVERAGE_STYLE[scope.coverage]}`}>
          <p className="flex items-center gap-2 font-bold">
            <Globe2 className="h-5 w-5" /> {r.sector.name}: SKDM {scope.coverage}
          </p>
          <p className="mt-1 text-sm text-cream/75">{scope.note}</p>
        </div>

        <Slider label="AB'ye ihracat payı" value={share} min={0} max={100} step={5} unit="%" prefix onChange={setShare} />
        <Slider label="Karbon fiyatı" value={price} min={30} max={150} step={5} unit=" €/tCO₂" onChange={setPrice} />
        <p className="flex gap-2 text-xs text-cream/50">
          <Info className="h-4 w-4 shrink-0" />
          Sadeleştirilmiş senaryo: tesisin toplam emisyonu × ihracat payı × karbon fiyatı ({fmt(CARBON.tlPerEuro)} TL/€, örnek kur). Resmî SKDM hesabı
          ürün bazında gömülü emisyonla yapılır.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-5">
          <p className="text-sm text-cream/60">{scope.coverage === "kapsam dışı" ? "Karbon fiyatı uygulansaydı (senaryo)" : "Bugünkü yıllık karbon yükü"}</p>
          <p className="mt-1 font-display text-3xl font-bold text-orange tabular-nums">
            <CountUp value={now / 1e6} digits={1} />
            <span className="text-lg"> mn TL</span>
          </p>
          <p className="mt-1 text-sm text-cream/55">{fmt((r.totalTCo2 * share) / 100)} tCO₂ ihracata düşüyor</p>
        </div>
        <div className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-5">
          <p className="text-sm text-cream/60">Seçili projelerden sonra</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums">
            <CountUp value={after / 1e6} digits={1} />
            <span className="text-lg"> mn TL</span>
          </p>
          <p className="mt-1 text-sm text-cream/55">{fmt(savedTCo2)} tCO₂/yıl azaltım</p>
        </div>
        <div className="rounded-2xl border border-accent/40 bg-accent/10 p-5 sm:col-span-2">
          <p className="text-sm text-cream/70">Projelerin karbon tarafında kazandırdığı</p>
          <p className="mt-1 font-display text-4xl font-bold text-accent tabular-nums">
            <CountUp value={(now - after) / 1e6} digits={1} />
            <span className="text-xl"> mn TL/yıl</span>
          </p>
          <p className="mt-1 text-sm text-cream/60">Enerji kazancına ek olarak. Karbon verisi ölçülen tesis, AB&apos;li alıcıya hazır cevapla gider.</p>
        </div>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  prefix = false,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  prefix?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-base font-semibold">
        {label}
        <span className="font-display text-xl text-accent tabular-nums">{prefix ? `${unit}${value}` : `${value}${unit}`}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--c-accent)]"
      />
    </label>
  );
}
