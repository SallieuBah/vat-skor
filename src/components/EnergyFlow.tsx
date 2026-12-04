"use client";

import { useReducedMotion } from "motion/react";

const PATHS = [
  "M-50,420 C200,300 380,520 620,380 S1050,180 1500,300",
  "M-50,520 C260,460 420,640 700,520 S1100,360 1500,460",
  "M-50,300 C180,200 420,360 640,260 S1000,80 1500,160",
  "M-50,620 C300,600 520,720 820,640 S1200,540 1500,600",
];
const COLORS = ["#2fb36b", "#4f8fdc", "#a6d96a", "#f28c28"];

/**
 * Decorative "power lines": soft curves with light pulses travelling along them,
 * like energy flowing through a plant. Purely visual, sits behind the hero.
 */
export function EnergyFlow({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    >
      <defs>
        {COLORS.map((c, i) => (
          <linearGradient key={c} id={`flow-${i}`} x1="0" x2="1">
            <stop offset="0%" stopColor={c} stopOpacity="0" />
            <stop offset="50%" stopColor={c} stopOpacity="0.55" />
            <stop offset="100%" stopColor={c} stopOpacity="0" />
          </linearGradient>
        ))}
        <filter id="flow-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      {PATHS.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={`url(#flow-${i})`} strokeWidth="1.5" opacity="0.5" />
          {!reduce &&
            [0, 1].map((k) => (
              <circle key={k} r="4" fill={COLORS[i]} filter="url(#flow-glow)">
                <animateMotion dur={`${7 + i * 1.7}s`} begin={`${k * 3.3 + i * 0.9}s`} repeatCount="indefinite" path={d} />
              </circle>
            ))}
          {!reduce &&
            [0, 1].map((k) => (
              <circle key={`c${k}`} r="1.8" fill="#fff">
                <animateMotion dur={`${7 + i * 1.7}s`} begin={`${k * 3.3 + i * 0.9}s`} repeatCount="indefinite" path={d} />
              </circle>
            ))}
        </g>
      ))}
    </svg>
  );
}
