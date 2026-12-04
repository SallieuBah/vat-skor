"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { ReactNode } from "react";

/** Card that tilts in 3D toward the pointer, with a moving glare. */
export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [9, -9]), { stiffness: 150, damping: 15 });
  const ry = useSpring(useTransform(px, [0, 1], [-11, 11]), { stiffness: 150, damping: 15 });
  const glare = useTransform([px, py], ([x, y]: number[]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.18), transparent 55%)`);

  return (
    <div style={{ perspective: 1100 }} className={className}>
      <motion.div
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        className="relative"
      >
        {children}
        {!reduce && <motion.div className="pointer-events-none absolute inset-0 rounded-[2rem]" style={{ background: glare }} />}
      </motion.div>
    </div>
  );
}
