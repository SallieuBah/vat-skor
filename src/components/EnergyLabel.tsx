import { GRADES, type Grade } from "@/config/benchmarks";

export const GRADE_COLORS: Record<Grade, string> = {
  A: "#1a9850",
  B: "#66bd63",
  C: "#a6d96a",
  D: "#fee08b",
  E: "#fdae61",
  F: "#f46d43",
  G: "#d73027",
};

/** Dark text on the light grade colours, white on the dark ones. */
export function gradeTextColor(g: Grade): string {
  return g === "A" || g === "G" || g === "F" ? "#ffffff" : "#0c1a26";
}

/**
 * Appliance-style A–G energy label. If `highlight` is given, that row gets
 * a marker arrow on the right and the other rows are dimmed.
 */
export function EnergyLabel({ highlight, className = "" }: { highlight?: Grade; className?: string }) {
  const rowH = 44;
  const gap = 8;
  const minW = 150;
  const step = 40;
  const markerX = minW + step * 6 + 40;
  const width = markerX + 110;
  const height = GRADES.length * (rowH + gap) - gap;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={highlight ? `Enerji notu: ${highlight}` : "A'dan G'ye enerji etiketi"}
    >
      {GRADES.map((g, i) => {
        const y = i * (rowH + gap);
        const w = minW + step * i;
        const dim = highlight && highlight !== g;
        return (
          <g key={g} opacity={dim ? 0.35 : 1}>
            <polygon
              points={`0,${y} ${w},${y} ${w + rowH / 2},${y + rowH / 2} ${w},${y + rowH} 0,${y + rowH}`}
              fill={GRADE_COLORS[g]}
            />
            <text
              x={16}
              y={y + rowH / 2}
              dominantBaseline="central"
              fontSize={28}
              fontWeight={700}
              fontFamily="var(--font-space-grotesk), sans-serif"
              fill={gradeTextColor(g)}
            >
              {g}
            </text>
          </g>
        );
      })}
      {highlight && (() => {
        const i = GRADES.indexOf(highlight);
        const y = i * (rowH + gap) - 6;
        const h = rowH + 12;
        return (
          <g>
            <polygon
              points={`${markerX},${y + h / 2} ${markerX + h / 2},${y} ${width},${y} ${width},${y + h} ${markerX + h / 2},${y + h}`}
              fill="#f3f0e8"
            />
            <text
              x={markerX + h / 2 + 30}
              y={y + h / 2}
              dominantBaseline="central"
              textAnchor="middle"
              fontSize={38}
              fontWeight={700}
              fontFamily="var(--font-space-grotesk), sans-serif"
              fill="#0c1a26"
            >
              {highlight}
            </text>
          </g>
        );
      })()}
    </svg>
  );
}

export function GradeBadge({ grade, size = "md" }: { grade: Grade; size?: "sm" | "md" | "xl" }) {
  const cls = {
    sm: "h-9 w-9 text-xl rounded-md",
    md: "h-14 w-14 text-3xl rounded-lg",
    xl: "h-40 w-40 text-[7rem] rounded-2xl",
  }[size];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-display font-bold leading-none ${cls}`}
      style={{ background: GRADE_COLORS[grade], color: gradeTextColor(grade) }}
    >
      {grade}
    </span>
  );
}
