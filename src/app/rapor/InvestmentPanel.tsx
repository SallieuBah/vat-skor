"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { CASHFLOW_YEARS } from "@/config/benchmarks";
import type { RoadmapStep } from "@/lib/scoring";
import { financeSummary, investmentTl } from "@/lib/scoring/finance";
import { fmt } from "@/lib/format";
import { CountUp } from "@/components/motion";

/** Compact TL: 12,4 mn TL */
const mn = (n: number) => `${fmt(n / 1e6, Math.abs(n) >= 1e7 ? 0 : 1)} mn TL`;

const W = 720;
const H = 280;
const PAD = { l: 64, r: 16, t: 20, b: 34 };

/**
 * Investment & payback for the projects currently selected in the roadmap:
 * headline numbers, a cumulative cash-flow line and per-project paybacks.
 */
export function InvestmentPanel({ steps }: { steps: RoadmapStep[] }) {
  const f = financeSummary(steps);
  const data = f.cumulativeByMonth;
  const months = data.length - 1;
  const lo = Math.min(0, ...data);
  const hi = Math.max(0, ...data);
  const span = hi - lo || 1;
  const x = (m: number) => PAD.l + (m / months) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + ((hi - v) / span) * (H - PAD.t - PAD.b);
  const path = data.map((v, m) => `${m ? "L" : "M"}${x(m).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const zeroY = y(0);
  const payM = Number.isFinite(f.paybackMonths) && f.paybackMonths <= months ? f.paybackMonths : null;

  // y ticks: 4 round values
  const step = niceStep(span / 5);
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-6; v += step) ticks.push(v);

  const [hover, setHover] = useState<number | null>(null);
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const m = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * months);
    setHover(m >= 0 && m <= months ? m : null);
  };

  const sorted = [...steps].sort((a, b) => a.project.paybackYears - b.project.paybackYears);
  const maxPb = Math.max(1, ...sorted.map((s) => s.project.paybackYears * 12));

  if (steps.length === 0) {
    return <p className="rounded-2xl border border-dashed border-cream/20 p-8 text-center text-lg text-cream/60">Yol haritasından en az bir proje seçin.</p>;
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Tahmini yatırım" value={f.investmentTl / 1e6} suffix=" mn TL" digits={1} />
        <Kpi label="Yıllık kazanç" value={f.annualSavingTl / 1e6} suffix=" mn TL" digits={1} />
        <Kpi label="Geri ödeme" value={Math.ceil(f.paybackMonths)} suffix=" ay" accent />
        <Kpi label={`${CASHFLOW_YEARS} yıllık net kazanç`} value={f.netAfterHorizonTl / 1e6} suffix=" mn TL" digits={1} accent />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Cumulative cash flow */}
        <figure className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-4 sm:p-5">
          <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-lg font-bold">Birikimli nakit akışı</span>
            <span className="text-sm text-cream/55">Yatırım başta, kazanç her ay eşit (iskontosuz)</span>
          </figcaption>
          <div className="relative">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-auto w-full touch-none"
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
              role="img"
              aria-label={`Yatırım ${payM ? Math.ceil(payM) + ". ayda" : ""} kendini öder`}
            >
              {ticks.map((v) => (
                <g key={v}>
                  <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={v === 0 ? 0.45 : 0.1} strokeWidth={v === 0 ? 1.5 : 1} />
                  <text x={PAD.l - 8} y={y(v)} textAnchor="end" dominantBaseline="central" fontSize={12} fill="currentColor" fillOpacity={0.55}>
                    {fmt(Math.abs(v) < 1 ? 0 : v / 1e6)} mn
                  </text>
                </g>
              ))}
              {Array.from({ length: CASHFLOW_YEARS }, (_, i) => (i + 1) * 12).map((m) => (
                <text key={m} x={x(m)} y={H - 10} textAnchor="middle" fontSize={12} fill="currentColor" fillOpacity={0.55}>
                  {m / 12}. yıl
                </text>
              ))}

              <clipPath id="below0"><rect x={0} y={zeroY} width={W} height={H} /></clipPath>
              <clipPath id="above0"><rect x={0} y={0} width={W} height={zeroY} /></clipPath>
              <path d={`${path} L${x(months)} ${zeroY} L${x(0)} ${zeroY} Z`} fill="var(--c-orange)" fillOpacity={0.16} clipPath="url(#below0)" />
              <path d={`${path} L${x(months)} ${zeroY} L${x(0)} ${zeroY} Z`} fill="var(--c-accent)" fillOpacity={0.18} clipPath="url(#above0)" />
              <motion.path
                key={path}
                d={path}
                fill="none"
                stroke="var(--c-accent)"
                strokeWidth={2.5}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />

              {payM !== null && (
                <g>
                  <line x1={x(payM)} x2={x(payM)} y1={PAD.t} y2={H - PAD.b} stroke="var(--c-accent)" strokeDasharray="4 4" strokeOpacity={0.7} />
                  <circle cx={x(payM)} cy={zeroY} r={7} fill="var(--c-accent)" stroke="var(--c-bg)" strokeWidth={2} />
                  <text
                    x={x(payM) + (x(payM) > W * 0.7 ? -12 : 12)}
                    y={PAD.t + 10}
                    textAnchor={x(payM) > W * 0.7 ? "end" : "start"}
                    fontSize={14}
                    fontWeight={700}
                    fill="currentColor"
                  >
                    {Math.ceil(payM)}. ayda kendini öder
                  </text>
                </g>
              )}

              {hover !== null && (
                <g pointerEvents="none">
                  <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" strokeOpacity={0.3} />
                  <circle cx={x(hover)} cy={y(data[hover])} r={5} fill="var(--c-accent)" stroke="var(--c-bg)" strokeWidth={2} />
                </g>
              )}
            </svg>
            {hover !== null && (
              <div
                className="pointer-events-none absolute top-2 rounded-xl border border-cream/15 bg-navy/95 px-3 py-2 text-sm shadow-xl"
                style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > months / 2 ? "-105%" : "5%"})` }}
              >
                <p className="text-cream/60">{hover}. ay</p>
                <p className="font-bold tabular-nums">{(data[hover] >= 0 ? "+" : "") + mn(data[hover])}</p>
              </div>
            )}
          </div>
        </figure>

        {/* Per-project payback */}
        <div className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-4 sm:p-5">
          <p className="mb-4 text-lg font-bold">Proje bazında geri ödeme</p>
          <ul className="space-y-3.5">
            {sorted.map((s) => {
              const months = s.project.paybackYears * 12;
              return (
                <li key={s.project.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold">{s.project.title}</span>
                    <span className="shrink-0 text-cream/60 tabular-nums">{fmt(months)} ay</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div className="h-2 flex-1 rounded-full bg-cream/10">
                      <motion.div
                        className="h-2 rounded-full bg-accent"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(months / maxPb) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                      />
                    </div>
                    <span className="w-24 shrink-0 text-right text-xs text-cream/55 tabular-nums">{mn(investmentTl(s))}</span>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-cream/50">Sağdaki tutar tahmini yatırımdır. Yatırım = yıllık kazanç × tipik geri ödeme süresi (örnek değer).</p>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, suffix, digits = 0, accent = false }: { label: string; value: number; suffix: string; digits?: number; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-5">
      <p className="text-sm text-cream/60">{label}</p>
      <p className={`mt-1 font-display text-3xl font-bold tabular-nums ${accent ? "text-accent" : ""}`}>
        {Number.isFinite(value) ? <CountUp value={value} digits={digits} /> : "—"}
        <span className="text-lg font-semibold">{suffix}</span>
      </p>
    </div>
  );
}

function niceStep(raw: number): number {
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
