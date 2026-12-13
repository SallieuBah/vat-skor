import { describe, expect, it } from "vitest";
import { BANK_RULE, CARBON, DEMO_PORTFOLIO, SAMPLE_FACILITIES } from "../../config/benchmarks";
import { buildRoadmap, type FacilityInput } from "./index";
import { assessForBank, carbonCostTl, financeSummary, investmentTl, isEligible, portfolioInput } from "./finance";

const sample: FacilityInput = { sector: "seramik", ...SAMPLE_FACILITIES.seramik };

describe("investment and payback", () => {
  it("estimates investment as saving × typical payback", () => {
    const step = buildRoadmap(sample)[0];
    expect(investmentTl(step)).toBeCloseTo(step.savedTl * step.project.paybackYears);
  });

  it("pays back when cumulative cash crosses zero", () => {
    const f = financeSummary(buildRoadmap(sample));
    expect(f.cumulativeByMonth[0]).toBeCloseTo(-f.investmentTl);
    expect(f.paybackMonths).toBeGreaterThan(0);
    const m = Math.ceil(f.paybackMonths);
    expect(f.cumulativeByMonth[m]).toBeGreaterThanOrEqual(-1e-6);
    expect(f.cumulativeByMonth[m - 1]).toBeLessThan(0);
    expect(f.netAfterHorizonTl).toBeCloseTo(f.annualSavingTl * 5 - f.investmentTl);
  });

  it("handles an empty selection", () => {
    const f = financeSummary([]);
    expect(f.investmentTl).toBe(0);
    expect(f.paybackMonths).toBe(Infinity);
  });
});

describe("carbon cost", () => {
  it("prices only the EU-exported share", () => {
    expect(carbonCostTl(1000, 0.5)).toBeCloseTo(1000 * 0.5 * CARBON.euroPerTCo2 * CARBON.tlPerEuro);
    expect(carbonCostTl(1000, 0)).toBe(0);
    expect(carbonCostTl(1000, 2)).toBeCloseTo(carbonCostTl(1000, 1));
  });
});

describe("bank assessment", () => {
  it("applies the eligibility rule", () => {
    expect(isEligible(BANK_RULE.minGradeAfter, 0)).toBe(true);
    expect(isEligible("D", BANK_RULE.minClassGain)).toBe(true);
    expect(isEligible("D", BANK_RULE.minClassGain - 1)).toBe(false);
  });

  it("assesses every portfolio facility consistently", () => {
    for (const p of DEMO_PORTFOLIO) {
      const input = portfolioInput(p);
      const a = assessForBank(input);
      expect(a.classGain).toBeGreaterThanOrEqual(0);
      expect(a.eligible).toBe(isEligible(a.gradeAfter, a.classGain));
      expect(a.co2ReductionT).toBeLessThanOrEqual(a.totalTCo2);
    }
  });
});
