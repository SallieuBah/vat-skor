import type { Grade } from "@/config/benchmarks";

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
  return g === "A" || g === "F" || g === "G" ? "#ffffff" : "#0c1a26";
}

export const GRADE_WORDS: Record<Grade, string> = {
  A: "Sektörün en verimlileri arasında",
  B: "Sektör ortalamasından iyi",
  C: "Sektör ortalamasında",
  D: "Sektör ortalamasının biraz üzerinde tüketim",
  E: "İyileştirme potansiyeli yüksek",
  F: "Ciddi iyileştirme potansiyeli",
  G: "Acil iyileştirme gerekli",
};

/**
 * Grade colour for TEXT: blended toward the page's foreground so light
 * grades (C, D, E) stay readable on white in light mode and on navy in dark mode.
 */
export function gradeInk(g: Grade): string {
  return `color-mix(in srgb, ${GRADE_COLORS[g]} 62%, var(--c-fg))`;
}
