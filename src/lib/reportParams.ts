import { SECTORS, type SectorId } from "@/config/benchmarks";
import type { FacilityInput } from "@/lib/scoring";

/** Short URL keys so a report link stays readable and shareable. */
export function toSearchParams(input: FacilityInput): string {
  const p = new URLSearchParams({
    s: input.sector,
    p: String(input.production),
    e: String(input.electricityKwh),
    g: String(input.naturalGasSm3),
    ha: input.hasCompressedAir ? "1" : "0",
    wh: input.hasWasteHeatRecovery ? "1" : "0",
    em: input.hasEnergyMonitoring ? "1" : "0",
  });
  return p.toString();
}

type Raw = Record<string, string | string[] | undefined>;

export function fromSearchParams(raw: Raw): FacilityInput | null {
  const get = (k: string) => {
    const v = raw[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const sector = get("s");
  if (!sector || !(sector in SECTORS)) return null;
  const num = (k: string) => Number(get(k) ?? NaN);
  const input: FacilityInput = {
    sector: sector as SectorId,
    production: num("p"),
    electricityKwh: num("e"),
    naturalGasSm3: num("g"),
    hasCompressedAir: get("ha") === "1",
    hasWasteHeatRecovery: get("wh") === "1",
    hasEnergyMonitoring: get("em") === "1",
  };
  if ([input.production, input.electricityKwh, input.naturalGasSm3].some((n) => !Number.isFinite(n))) return null;
  return input;
}
