import { GRADES } from "@/config/benchmarks";
import { GRADE_COLORS } from "@/lib/gradeColors";

/**
 * VAT Skor brand: a miniature A–G energy label as the mark, rising like a
 * staircase, with the wordmark beside it. Bars stretch on hover.
 */
export function BrandMark({
  compact = false,
  className = "",
  wordmarkClassName = "",
}: {
  compact?: boolean;
  className?: string;
  /** Extra classes for the "VAT Skor" text, e.g. to hide it on phones. */
  wordmarkClassName?: string;
}) {
  const bars = GRADES.slice(0, 5);
  return (
    <span className={`group inline-flex items-center gap-2 sm:gap-3 ${className}`}>
      <span className="relative flex h-9 w-9 shrink-0 sm:h-11 sm:w-11 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-blue to-[#0b2f57] shadow-lg shadow-brand-blue/30">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.35),transparent_55%)]" />
        <span className="relative flex flex-col gap-[2px]">
          {bars.map((g, i) => (
            <span
              key={g}
              className="block h-[4px] rounded-r-sm transition-all duration-500 ease-out group-hover:w-[26px]"
              style={{ width: `${10 + i * 4}px`, background: GRADE_COLORS[g], transitionDelay: `${i * 40}ms` }}
            />
          ))}
        </span>
      </span>
      {!compact && (
        <span className={`font-display text-xl leading-none sm:text-2xl font-bold tracking-tight whitespace-nowrap ${wordmarkClassName}`}>
          <span className="text-brand-blue">VAT</span> <span className="text-gradient">Skor</span>
        </span>
      )}
    </span>
  );
}
