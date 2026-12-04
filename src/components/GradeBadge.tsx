import type { Grade } from "@/config/benchmarks";
import { GRADE_COLORS, gradeTextColor } from "@/lib/gradeColors";

export function GradeBadge({ grade, size = "md", className = "" }: { grade: Grade; size?: "sm" | "md" | "lg"; className?: string }) {
  const cls = {
    sm: "h-9 w-9 text-xl rounded-lg",
    md: "h-14 w-14 text-3xl rounded-xl",
    lg: "h-20 w-20 text-5xl rounded-2xl",
  }[size];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-display font-bold leading-none shadow-lg ${cls} ${className}`}
      style={{ background: GRADE_COLORS[grade], color: gradeTextColor(grade), boxShadow: `0 8px 24px -8px ${GRADE_COLORS[grade]}` }}
    >
      {grade}
    </span>
  );
}
