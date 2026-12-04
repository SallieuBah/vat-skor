"use client";

import { motion, useReducedMotion } from "motion/react";
import { Flame, Leaf, Zap } from "lucide-react";

const lines: { text: string; highlight?: string }[][] = [
  [{ text: "Binaların" }, { text: "kimliği" }, { text: "var." }],
  [{ text: "Artık" }, { text: "fabrikaların" }, { text: "da" }],
  [{ text: "notu", highlight: "gradient" }, { text: "olacak." }],
];

export function HeroTitle() {
  const reduce = useReducedMotion();
  let n = 0;
  return (
    <h1 className="text-[clamp(2.3rem,7.5vw,3.4rem)] leading-[1.06] font-bold lg:text-[clamp(3rem,4.4vw,4.6rem)]">
      {lines.map((line, li) => (
        <span key={li} className="block whitespace-nowrap">
          {line.map((w) => {
            const i = n++;
            return (
              <span key={w.text} className="inline-block overflow-hidden pr-[0.25em] align-bottom">
                <motion.span
                  className={`inline-block ${w.highlight ? "text-gradient" : ""}`}
                  initial={reduce ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.15 + i * 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w.text}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

const chips = [
  { Icon: Zap, label: "Elektrik", cls: "-top-5 -left-4 sm:-left-8", color: "#f2c94c", delay: 0 },
  { Icon: Flame, label: "Isıl enerji", cls: "top-1/2 -right-4 sm:-right-10", color: "#f28c28", delay: 1.5 },
  { Icon: Leaf, label: "Karbon", cls: "-bottom-5 left-10", color: "#2fb36b", delay: 3 },
];

export function FloatingChips() {
  return (
    <>
      {chips.map((c, i) => (
        <motion.div
          key={c.label}
          className={`absolute ${c.cls} hidden sm:block`}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2 + i * 0.15, type: "spring", stiffness: 200, damping: 15 }}
        >
          <div
            className="flex animate-float items-center gap-2 rounded-full border border-white/15 bg-navy/85 px-4 py-2 text-sm font-semibold shadow-xl backdrop-blur"
            style={{ animationDelay: `${c.delay}s` }}
          >
            <c.Icon className="h-4 w-4" style={{ color: c.color }} />
            {c.label}
          </div>
        </motion.div>
      ))}
    </>
  );
}
