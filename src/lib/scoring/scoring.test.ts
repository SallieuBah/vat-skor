import { describe, expect, it } from "vitest";
import { FACTORS, GRADE_THRESHOLDS, SAMPLE_FACILITIES, SECTORS } from "../../config/benchmarks";
import {
  buildRoadmap,
  emissionsTCo2,
  gasKgCo2PerKwh,
  gasToKwh,
  gradeFromRatio,
  projectApplies,
  scoreFacility,
  simulateProjects,
  validateInput,
  type FacilityInput,
} from "./index";

const base: FacilityInput = {
  sector: "seramik",
  production: 1000,
  electricityKwh: 0,
  naturalGasSm3: 0,
  hasCompressedAir: false,
  hasWasteHeatRecovery: false,
  hasEnergyMonitoring: false,
};

/** Build an input whose ÖET is exactly `ratio` × sector median (all as electricity). */
function atRatio(ratio: number, extra: Partial<FacilityInput> = {}): FacilityInput {
  const median = SECTORS[base.sector].total.median;
  return { ...base, electricityKwh: ratio * median * base.production, ...extra };
}

describe("gradeFromRatio", () => {
  it("uses the threshold table, bounds inclusive", () => {
    expect(gradeFromRatio(0.5)).toBe("A");
    expect(gradeFromRatio(GRADE_THRESHOLDS.A)).toBe("A");
    expect(gradeFromRatio(0.8)).toBe("B");
    expect(gradeFromRatio(1.0)).toBe("C");
    expect(gradeFromRatio(1.1)).toBe("D");
    expect(gradeFromRatio(1.3)).toBe("E");
    expect(gradeFromRatio(GRADE_THRESHOLDS.F)).toBe("F");
    expect(gradeFromRatio(1.51)).toBe("G");
  });
});

describe("energy and carbon conversions", () => {
  it("converts gas with the configured lower heating value", () => {
    expect(gasToKwh(100)).toBeCloseTo(100 * FACTORS.naturalGasLhvKwhPerSm3);
  });

  it("derives the gas factor from 56,100 kg CO₂/TJ (≈0.202 kg/kWh)", () => {
    expect(gasKgCo2PerKwh()).toBeCloseTo(0.20196, 5);
  });

  it("sums electricity and gas emissions in tonnes", () => {
    const t = emissionsTCo2(1000, 1000);
    expect(t).toBeCloseTo((1000 * FACTORS.gridKgCo2PerKwh + 1000 * gasKgCo2PerKwh()) / 1000);
  });
});

describe("scoreFacility", () => {
  it("computes ÖET as total energy / production", () => {
    const r = scoreFacility({ ...base, electricityKwh: 100_000, naturalGasSm3: 10_000 });
    expect(r.totalEnergyKwh).toBeCloseTo(100_000 + gasToKwh(10_000));
    expect(r.sec).toBeCloseTo(r.totalEnergyKwh / 1000);
  });

  it("gives C at the sector median and reports 0% vs median", () => {
    const r = scoreFacility(atRatio(1));
    expect(r.grade).toBe("C");
    expect(r.percentVsMedian).toBeCloseTo(0);
  });

  it("reports percent above the median", () => {
    expect(scoreFacility(atRatio(1.25)).percentVsMedian).toBeCloseTo(25);
  });

  it("applies the good-practice bonus to the overall grade", () => {
    // 1.06 is D without bonus; with both practices (−4%) it drops to ≈1.018 → C
    expect(scoreFacility(atRatio(1.06)).grade).toBe("D");
    const withPractices = scoreFacility(
      atRatio(1.06, { hasWasteHeatRecovery: true, hasEnergyMonitoring: true }),
    );
    expect(withPractices.grade).toBe("C");
    expect(withPractices.rawRatio).toBeCloseTo(1.06);
    expect(withPractices.subScores.practices).toEqual({ count: 2, max: 2, grade: "A" });
  });

  it("grades electricity and thermal sub-scores against their own medians", () => {
    const s = SECTORS.seramik;
    const r = scoreFacility({
      ...base,
      electricityKwh: s.electricity.median * 0.7 * base.production,
      naturalGasSm3: (s.thermal.median * 1.6 * base.production) / FACTORS.naturalGasLhvKwhPerSm3,
    });
    expect(r.subScores.electricity.grade).toBe("A");
    expect(r.subScores.thermal.grade).toBe("G");
  });

  it("rejects invalid input", () => {
    expect(validateInput({ ...base, production: 0, electricityKwh: 1 })).not.toHaveLength(0);
    expect(() => scoreFacility(base)).toThrow();
  });

  it("scores every sample facility without errors", () => {
    for (const [sector, sample] of Object.entries(SAMPLE_FACILITIES)) {
      const r = scoreFacility({ sector: sector as FacilityInput["sector"], ...sample });
      expect(r.roadmap.length).toBeGreaterThan(0);
    }
  });
});

describe("roadmap", () => {
  it("proposes kiln waste heat recovery for ceramics without heat recovery", () => {
    const ids = buildRoadmap(atRatio(1.2, { naturalGasSm3: 1000 })).map((s) => s.project.id);
    expect(ids).toContain("firin-atik-isi");
    expect(ids).not.toContain("proses-atik-isi");
  });

  it("does not propose waste heat recovery when it already exists", () => {
    const ids = buildRoadmap(atRatio(1.2, { hasWasteHeatRecovery: true, naturalGasSm3: 1000 })).map(
      (s) => s.project.id,
    );
    expect(ids).not.toContain("firin-atik-isi");
  });

  it("proposes a compressed air leak survey only when there is compressed air", () => {
    expect(buildRoadmap(atRatio(1.2)).map((s) => s.project.id)).not.toContain("basincli-hava-kacak");
    expect(buildRoadmap(atRatio(1.2, { hasCompressedAir: true })).map((s) => s.project.id)).toContain(
      "basincli-hava-kacak",
    );
  });

  it("skips projects with nothing to save (no gas → no thermal projects)", () => {
    const ids = buildRoadmap(atRatio(1.2)).map((s) => s.project.id);
    expect(ids).not.toContain("kazan-yalitim");
  });

  it("never makes the grade worse step by step", () => {
    const sample = SAMPLE_FACILITIES.seramik;
    const steps = buildRoadmap({ sector: "seramik", ...sample });
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i].ratioAfter).toBeLessThanOrEqual(steps[i - 1].ratioAfter);
    }
    expect(steps.every((s) => s.savedTl > 0 && s.savedTCo2 > 0)).toBe(true);
  });

  it("matches project conditions on sector", () => {
    const rule = {
      id: "x",
      zone: "motors" as const,
      title: "",
      description: "",
      when: { sectors: ["sut" as const] },
      electricitySaving: 0.1,
      thermalSaving: 0,
      paybackYears: 1,
    };
    expect(projectApplies(rule, base)).toBe(false);
    expect(projectApplies(rule, { ...base, sector: "sut" })).toBe(true);
  });
});

describe("simulateProjects", () => {
  const sample: FacilityInput = { sector: "seramik", ...SAMPLE_FACILITIES.seramik };

  it("returns the current grade and no savings with nothing selected", () => {
    const r = scoreFacility(sample);
    const sim = simulateProjects(sample, new Set());
    expect(sim.grade).toBe(r.grade);
    expect(sim.ratio).toBeCloseTo(r.ratio);
    expect(sim.savedTl).toBe(0);
  });

  it("matches the full roadmap when every project is selected", () => {
    const r = scoreFacility(sample);
    const sim = simulateProjects(sample, new Set(r.roadmap.map((s) => s.project.id)));
    expect(sim.grade).toBe(r.roadmap.at(-1)!.gradeAfter);
    expect(sim.savedTl).toBeCloseTo(r.roadmap.reduce((a, s) => a + s.savedTl, 0));
  });

  it("includes only the selected projects", () => {
    const sim = simulateProjects(sample, new Set(["basincli-hava-kacak"]));
    expect(sim.gasSavedSm3).toBe(0);
    expect(sim.electricitySavedKwh).toBeCloseTo(sample.electricityKwh * 0.05);
  });
});
