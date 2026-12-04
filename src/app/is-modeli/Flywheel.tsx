"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Database } from "lucide-react";

const NODES = ["Daha çok tesis", "Daha zengin veri", "Daha doğru kıyaslama", "Daha çok güven"];

/** Data flywheel: a glowing pulse orbits the ring while each stage lights up in turn. */
export function Flywheel() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setActive((a) => (a + 1) % NODES.length), 1500);
    return () => clearInterval(id);
  }, [reduce]);

  const R = 42; // % of the box
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
      {/* ring */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2fb36b" />
            <stop offset="100%" stopColor="#2462ab" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="url(#ring)" strokeOpacity="0.25" strokeWidth="6" />
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke="url(#ring)"
          strokeWidth="1.2"
          strokeDasharray="2 3"
          className={reduce ? "" : "origin-center animate-spin-slow"}
        />
      </svg>
      {/* orbiting pulse */}
      {!reduce && (
        <motion.div className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }}>
          <span
            className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_20px_6px_#2fb36b]"
            style={{ left: "50%", top: `${50 - R}%` }}
          />
        </motion.div>
      )}
      {/* centre */}
      <div className="absolute top-1/2 left-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-accent text-center shadow-[0_0_60px_-10px_#2fb36b]">
        <Database className="h-8 w-8 text-white" />
        <span className="mt-1 font-display text-lg leading-tight font-bold text-white">
          VAT etüt
          <br />
          verisi
        </span>
      </div>
      {/* nodes */}
      {NODES.map((n, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / NODES.length;
        const on = i === active;
        return (
          <motion.div
            key={n}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${50 + R * Math.cos(a)}%`, top: `${50 + R * Math.sin(a)}%` }}
            animate={{ scale: on ? 1.12 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            <div
              className={`w-36 rounded-2xl px-3 py-3 text-center text-base leading-tight font-bold transition-colors duration-500 sm:w-40 ${
                on ? "bg-accent text-navy shadow-[0_0_40px_-5px_#2fb36b]" : "border border-cream/15 bg-navy-2 text-cream"
              }`}
            >
              {n}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
