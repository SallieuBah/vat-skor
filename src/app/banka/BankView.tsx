"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CheckCircle2, ClipboardCheck, Clock, Leaf, Search, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { BANK_RULE, DEMO_PORTFOLIO, SECTORS } from "@/config/benchmarks";
import { assessForBank, portfolioInput } from "@/lib/scoring/finance";
import { toSearchParams } from "@/lib/reportParams";
import { GradeBadge } from "@/components/GradeBadge";
import { CountUp, Reveal } from "@/components/motion";
import { fmt } from "@/lib/format";
import { useDemoAction } from "@/lib/demoBus";

type Filter = "all" | "eligible" | "review";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "eligible", label: "Uygun" },
  { id: "review", label: "İnceleme gerekli" },
];

const mn = (n: number) => `${fmt(n / 1e6, n >= 1e7 ? 0 : 1)} mn TL`;

export function BankView() {
  const rows = useMemo(
    () =>
      DEMO_PORTFOLIO.map((p) => {
        const input = portfolioInput(p);
        return { id: p.id, input, a: assessForBank(input), url: `/rapor?${toSearchParams(input)}` };
      }),
    [],
  );
  const [filter, setFilter] = useState<Filter>("all");
  useDemoAction((a) => {
    if (a.type === "bank-filter") setFilter(a.filter);
  });

  const shown = rows.filter((r) => (filter === "all" ? true : filter === "eligible" ? r.a.eligible : !r.a.eligible));
  const eligible = rows.filter((r) => r.a.eligible);
  const credit = eligible.reduce((s, r) => s + r.a.finance.investmentTl, 0);
  const co2 = eligible.reduce((s, r) => s + r.a.co2ReductionT, 0);
  const avgPayback = eligible.reduce((s, r) => s + r.a.finance.paybackMonths, 0) / Math.max(1, eligible.length);

  return (
    <div data-demo="bank" className="space-y-8">
      <Reveal>
        <div className="glass flex flex-wrap items-center gap-4 rounded-2xl p-5">
          <ClipboardCheck className="h-8 w-8 shrink-0 text-accent" />
          <p className="flex-1 text-lg">
            <span className="font-bold">Uygunluk kuralı:</span> Yol haritası sonrası not <b>{BANK_RULE.minGradeAfter} veya üzeri</b> ya da en az{" "}
            <b>{BANK_RULE.minClassGain} sınıf</b> iyileşme. Kural bankaya göre ayarlanabilir.
          </p>
          <span className="rounded-full border border-orange/40 bg-orange/10 px-3 py-1 text-sm font-semibold text-orange">Örnek portföy · anonim</span>
        </div>
      </Reveal>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Kpi icon={<Search className="h-5 w-5" />} label="Başvuru" value={rows.length} />
        <Kpi icon={<CheckCircle2 className="h-5 w-5" />} label="Krediye uygun" value={eligible.length} suffix={` / ${rows.length}`} accent />
        <Kpi icon={<Wallet className="h-5 w-5" />} label="Uygun kredi hacmi" value={credit / 1e6} digits={1} suffix=" mn TL" />
        <Kpi icon={<Leaf className="h-5 w-5" />} label="Yıllık CO₂ azaltımı" value={co2} suffix=" t" accent />
      </div>

      <div className="glass rounded-[2rem] p-4 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-1 rounded-full border border-cream/10 bg-cream/5 p-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors sm:text-base ${filter === f.id ? "text-navy" : "text-cream/70 hover:text-cream"}`}
              >
                {filter === f.id && <motion.span layoutId="bank-filter" className="absolute inset-0 rounded-full bg-accent" />}
                <span className="relative">{f.label}</span>
              </button>
            ))}
          </div>
          <p className="flex items-center gap-2 text-sm text-cream/60">
            <Clock className="h-4 w-4" /> Uygunların ortalama geri ödemesi: <b className="text-cream">{fmt(Math.ceil(avgPayback))} ay</b>
          </p>
        </div>

        {/* Header (desktop) */}
        <div className="hidden grid-cols-[1.1fr_1.2fr_1.3fr_1fr_0.8fr_0.9fr_1.1fr] gap-4 border-b border-cream/10 px-4 pb-3 text-sm font-semibold text-cream/50 lg:grid">
          <span>Tesis</span>
          <span>Sektör</span>
          <span>Bugün → hedef</span>
          <span className="text-right">Kredi ihtiyacı</span>
          <span className="text-right">Geri ödeme</span>
          <span className="text-right">CO₂ azaltımı</span>
          <span className="text-right">Durum</span>
        </div>

        <ul className="mt-2 space-y-2">
          <AnimatePresence initial={false}>
            {shown.map((r, i) => (
              <motion.li
                key={r.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}
                exit={{ opacity: 0, scale: 0.97 }}
              >
                <Link
                  href={r.url}
                  className="group grid grid-cols-2 items-center gap-x-4 gap-y-3 rounded-2xl border border-transparent px-4 py-3 transition hover:border-cream/15 hover:bg-cream/5 lg:grid-cols-[1.1fr_1.2fr_1.3fr_1fr_0.8fr_0.9fr_1.1fr]"
                >
                  <span className="font-display text-lg font-bold">{r.id}</span>
                  <span className="text-right text-cream/70 lg:text-left">{SECTORS[r.input.sector].name}</span>
                  <span className="flex items-center gap-2">
                    <GradeBadge grade={r.a.gradeNow} size="sm" />
                    <ArrowRight className="h-4 w-4 text-cream/40" />
                    <GradeBadge grade={r.a.gradeAfter} size="sm" />
                    {r.a.classGain > 0 && <span className="text-sm font-semibold text-accent">+{r.a.classGain}</span>}
                  </span>
                  <Cell label="Kredi ihtiyacı" value={mn(r.a.finance.investmentTl)} />
                  <Cell label="Geri ödeme" value={`${fmt(Math.ceil(r.a.finance.paybackMonths))} ay`} />
                  <Cell label="CO₂ azaltımı" value={`${fmt(r.a.co2ReductionT)} t`} />
                  <span className="col-span-2 flex justify-end lg:col-span-1">
                    {r.a.eligible ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-sm font-bold text-accent">
                        <CheckCircle2 className="h-4 w-4" /> Uygun
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-orange/15 px-3 py-1 text-sm font-bold text-orange">
                        <Search className="h-4 w-4" /> İnceleme
                      </span>
                    )}
                  </span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <p className="mt-6 text-sm text-cream/50">
          Satıra tıklayınca tesisin raporu açılır. Kredi ihtiyacı = yol haritasındaki projelerin tahmini yatırımı. Tüm tesisler ve değerler örnektir.
        </p>
      </div>
    </div>
  );
}

function Kpi({ icon, label, value, digits = 0, suffix = "", accent = false }: { icon: React.ReactNode; label: string; value: number; digits?: number; suffix?: string; accent?: boolean }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="flex items-center gap-2 text-sm text-cream/60">
        {icon} {label}
      </p>
      <p className={`mt-1 font-display text-2xl font-bold tabular-nums sm:text-3xl ${accent ? "text-accent" : ""}`}>
        <CountUp value={value} digits={digits} />
        <span className="text-lg font-semibold">{suffix}</span>
      </p>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <span className="text-left tabular-nums lg:text-right">
      <span className="block text-xs text-cream/50 lg:hidden">{label}</span>
      {value}
    </span>
  );
}
