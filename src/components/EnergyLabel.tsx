"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { GRADES, type Grade } from "@/config/benchmarks";
import { GRADE_COLORS, gradeTextColor } from "@/lib/gradeColors";

const ROW_EM = 2.5;
const GAP_EM = 0.45;

/**
 * Appliance-style A–G label. Bars grow in one after another; the marker
 * glides to the highlighted grade (and follows it when it changes).
 * `cycle` makes the marker tour the grades G → A on its own (hero use).
 */
export function EnergyLabel({
  highlight,
  cycle = false,
  className = "",
}: {
  highlight?: Grade;
  cycle?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [cycled, setCycled] = useState<Grade>("G");

  useEffect(() => {
    if (!cycle || reduce) return;
    let i = GRADES.length - 1;
    const id = setInterval(() => {
      i = i <= 0 ? GRADES.length - 1 : i - 1;
      setCycled(GRADES[i]);
    }, 1100);
    return () => clearInterval(id);
  }, [cycle, reduce]);

  const active = cycle ? (reduce ? "A" : cycled) : highlight;
  const idx = active ? GRADES.indexOf(active) : -1;

  return (
    <div
      className={`relative select-none ${className}`}
      role="img"
      aria-label={active && !cycle ? `Enerji notu: ${active}` : "A'dan G'ye enerji etiketi"}
      style={{ height: `${GRADES.length * ROW_EM + (GRADES.length - 1) * GAP_EM}em` }}
    >
      {GRADES.map((g, i) => {
        const dim = active && active !== g;
        return (
          <motion.div
            key={g}
            className="absolute left-0 flex items-center pl-[0.6em] font-display font-bold"
            style={{
              top: `${i * (ROW_EM + GAP_EM)}em`,
              height: `${ROW_EM}em`,
              width: `${38 + i * 7.5}%`,
              background: GRADE_COLORS[g],
              color: gradeTextColor(g),
              clipPath: "polygon(0 0, calc(100% - 1.25em) 0, 100% 50%, calc(100% - 1.25em) 100%, 0 100%)",
              transformOrigin: "left center",
              fontSize: "1em",
            }}
            initial={reduce ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: dim ? 0.28 : 1 }}
            transition={{
              scaleX: { delay: 0.15 + i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.35 },
            }}
          >
            <span className="text-[1.5em] leading-none">{g}</span>
          </motion.div>
        );
      })}

      {idx >= 0 && (
        <motion.div
          className="absolute right-0 flex items-center"
          style={{ height: `${ROW_EM + 0.6}em` }}
          initial={reduce ? false : { opacity: 0, x: 30, top: `${idx * (ROW_EM + GAP_EM) - 0.3}em` }}
          animate={{ opacity: 1, x: 0, top: `${idx * (ROW_EM + GAP_EM) - 0.3}em` }}
          transition={{ type: "spring", stiffness: 160, damping: 20, opacity: { delay: 0.8 }, x: { delay: 0.8 } }}
        >
          <div
            className="flex h-full items-center justify-end pr-[0.7em] pl-[1.6em] font-display font-bold"
            style={{
              background: "var(--color-cream)",
              color: "var(--color-navy)",
              clipPath: "polygon(1.1em 0, 100% 0, 100% 100%, 1.1em 100%, 0 50%)",
              minWidth: "4.6em",
              boxShadow: "0 0 30px color-mix(in srgb, var(--color-cream) 35%, transparent)",
            }}
          >
            <motion.span key={active} initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-[2em] leading-none">
              {active}
            </motion.span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
