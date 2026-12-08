"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import { useState } from "react";
import { useDemoAction } from "@/lib/demoBus";
import { GRADES, GRADE_THRESHOLDS } from "@/config/benchmarks";
import { EnergyLabel } from "@/components/EnergyLabel";
import { gradeFromRatio } from "@/lib/scoring";
import { GRADE_COLORS, GRADE_WORDS, gradeInk, gradeTextColor } from "@/lib/gradeColors";

const MIN = 50;
const MAX = 170;

export function TryItSlider() {
  const [pct, setPct] = useState(112);

  // Presentation mode: sweep the slider so the grade changes on its own.
  useDemoAction((a) => {
    if (a.type === "slider") animate(a.from, a.to, { duration: 3.2, ease: "easeInOut", onUpdate: (v) => setPct(Math.round(v)) });
  });
  const ratio = pct / 100;
  const grade = gradeFromRatio(ratio);
  const color = GRADE_COLORS[grade];
  const diff = pct - 100;

  // Coloured zones of the track, from the configured thresholds.
  const bounds = [MIN, ...GRADES.slice(0, -1).map((g) => GRADE_THRESHOLDS[g as keyof typeof GRADE_THRESHOLDS] * 100), MAX];
  const pos = (v: number) => ((Math.min(Math.max(v, MIN), MAX) - MIN) / (MAX - MIN)) * 100;

  return (
    <div data-demo="tryit" className="glass mt-10 grid items-center gap-10 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <div className="flex items-center gap-6">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={grade}
              initial={{ scale: 0.5, rotate: -10, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
              className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl font-display text-7xl font-bold sm:h-32 sm:w-32 sm:text-8xl"
              style={{ background: color, color: gradeTextColor(grade), boxShadow: `0 20px 60px -15px ${color}` }}
            >
              {grade}
            </motion.div>
          </AnimatePresence>
          <div>
            <p className="text-lg text-cream/60">Sektör medyanına göre tüketim</p>
            <p className="font-display text-5xl font-bold tabular-nums">%{pct}</p>
            <p className="mt-1 text-lg font-semibold" style={{ color: gradeInk(grade) }}>
              {GRADE_WORDS[grade]}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <div className="relative h-4 overflow-hidden rounded-full">
            {GRADES.map((g, i) => (
              <div
                key={g}
                className="absolute top-0 h-full"
                style={{ left: `${pos(bounds[i])}%`, width: `${pos(bounds[i + 1]) - pos(bounds[i])}%`, background: GRADE_COLORS[g] }}
              />
            ))}
          </div>
          <input
            type="range"
            min={MIN}
            max={MAX}
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
            aria-label="Sektör medyanına göre tüketim yüzdesi"
            className="relative -mt-4 h-4 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-navy [&::-moz-range-thumb]:bg-cream [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-navy [&::-webkit-slider-thumb]:bg-cream [&::-webkit-slider-thumb]:shadow-[0_0_20px_rgba(243,240,232,.6)]"
          />
          <div className="relative mt-3 h-6 text-sm text-cream/55">
            <span className="absolute left-0">%{MIN}</span>
            <span className="absolute -translate-x-1/2 font-semibold text-cream" style={{ left: `${pos(100)}%` }}>
              Medyan
            </span>
            <span className="absolute right-0">%{MAX}</span>
          </div>
          <p className="mt-4 text-lg text-cream/75">
            {diff === 0
              ? "Tesis tam sektör medyanında tüketiyor."
              : `Tesis, sektör medyanının %${Math.abs(diff)} ${diff > 0 ? "üzerinde" : "altında"} enerji tüketiyor.`}
          </p>
        </div>
      </div>
      <EnergyLabel highlight={grade} className="mx-auto w-full max-w-md text-[15px] sm:text-[17px]" />
    </div>
  );
}
