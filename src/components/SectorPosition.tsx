import { fmt } from "@/lib/format";

/**
 * Horizontal bar of the sector ÖET distribution (best 10% → worst 10%)
 * with the facility's position marked.
 */
export function SectorPosition({
  value,
  p10,
  median,
  p90,
  unit,
}: {
  value: number;
  p10: number;
  median: number;
  p90: number;
  unit: string;
}) {
  const lo = Math.min(p10, value) * 0.9;
  const hi = Math.max(p90, value) * 1.05;
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const markers = [
    { v: p10, label: "En iyi %10" },
    { v: median, label: "Medyan" },
    { v: p90, label: "En kötü %10" },
  ];

  return (
    <div className="pt-16 pb-14">
      <div className="relative h-5 rounded-full" style={{ background: "linear-gradient(90deg,#1a9850,#a6d96a,#fee08b,#f46d43,#d73027)" }}>
        {markers.map((m) => (
          <div key={m.label} className="absolute top-0 h-5" style={{ left: `${x(m.v)}%` }}>
            <div className="h-9 w-0.5 -translate-x-1/2 bg-cream/70" />
            <div className="absolute top-10 -translate-x-1/2 text-center text-sm whitespace-nowrap text-cream/70">
              {m.label}
              <br />
              {fmt(m.v)}
            </div>
          </div>
        ))}
        <div className="absolute bottom-full mb-2 -translate-x-1/2 text-center" style={{ left: `${x(value)}%` }}>
          <div className="rounded-lg bg-cream px-3 py-1 font-display text-lg font-bold whitespace-nowrap text-navy">
            Siz: {fmt(value)} {unit}
          </div>
          <div className="mx-auto h-0 w-0 border-x-8 border-t-8 border-x-transparent border-t-cream" />
        </div>
      </div>
    </div>
  );
}
