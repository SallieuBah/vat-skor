import { BANK_RULE, CARBON, CASHFLOW_YEARS, GRADES, type Grade } from "../../config/benchmarks";
import { buildRoadmap, scoreFacility, type FacilityInput, type RoadmapStep } from "./index";

/* ── Investment and payback ─────────────────────────────────────────── */

/** Estimated investment for one roadmap step, TL (saving × typical payback). */
export function investmentTl(step: Pick<RoadmapStep, "savedTl" | "project">): number {
  return step.savedTl * step.project.paybackYears;
}

export interface FinanceSummary {
  investmentTl: number;
  annualSavingTl: number;
  /** Simple payback of the whole package, months (Infinity with no saving). */
  paybackMonths: number;
  /** Net cumulative cash position at the end of each month, months 0…years×12. */
  cumulativeByMonth: number[];
  /** Net gain after the horizon, TL. */
  netAfterHorizonTl: number;
}

/**
 * Package view: all investments at month 0, savings arrive evenly every month.
 * Deliberately simple (no discounting, no price escalation) so it can be
 * explained on one slide.
 */
export function financeSummary(steps: readonly RoadmapStep[], years = CASHFLOW_YEARS): FinanceSummary {
  const investment = steps.reduce((a, s) => a + investmentTl(s), 0);
  const annual = steps.reduce((a, s) => a + s.savedTl, 0);
  const monthly = annual / 12;
  const cumulativeByMonth = Array.from({ length: years * 12 + 1 }, (_, m) => -investment + monthly * m);
  return {
    investmentTl: investment,
    annualSavingTl: annual,
    paybackMonths: annual > 0 ? (investment / annual) * 12 : Infinity,
    cumulativeByMonth,
    netAfterHorizonTl: cumulativeByMonth.at(-1)!,
  };
}

/* ── Carbon price scenario ──────────────────────────────────────────── */

/** Annual carbon cost of the EU-exported share, TL. */
export function carbonCostTl(
  tCo2: number,
  euExportShare: number,
  euroPerTCo2: number = CARBON.euroPerTCo2,
  tlPerEuro: number = CARBON.tlPerEuro,
): number {
  const share = Math.min(Math.max(euExportShare, 0), 1);
  return tCo2 * share * euroPerTCo2 * tlPerEuro;
}

/* ── Bank view ──────────────────────────────────────────────────────── */

export const gradeIndex = (g: Grade) => GRADES.indexOf(g);

export interface BankAssessment {
  gradeNow: Grade;
  gradeAfter: Grade;
  /** Number of classes gained with the full roadmap. */
  classGain: number;
  eligible: boolean;
  finance: FinanceSummary;
  co2ReductionT: number;
  totalTCo2: number;
}

export function isEligible(gradeAfter: Grade, classGain: number): boolean {
  return gradeIndex(gradeAfter) <= gradeIndex(BANK_RULE.minGradeAfter) || classGain >= BANK_RULE.minClassGain;
}

export function assessForBank(input: FacilityInput): BankAssessment {
  const r = scoreFacility(input);
  const steps = buildRoadmap(input);
  const gradeAfter = steps.at(-1)?.gradeAfter ?? r.grade;
  const classGain = gradeIndex(r.grade) - gradeIndex(gradeAfter);
  return {
    gradeNow: r.grade,
    gradeAfter,
    classGain,
    eligible: isEligible(gradeAfter, classGain),
    finance: financeSummary(steps),
    co2ReductionT: steps.reduce((a, s) => a + s.savedTCo2, 0),
    totalTCo2: r.totalTCo2,
  };
}

/** Strip the label from a portfolio entry to get a scoring input. */
export function portfolioInput(p: FacilityInput & { id: string }): FacilityInput {
  const { sector, production, electricityKwh, naturalGasSm3, hasCompressedAir, hasWasteHeatRecovery, hasEnergyMonitoring } = p;
  return { sector, production, electricityKwh, naturalGasSm3, hasCompressedAir, hasWasteHeatRecovery, hasEnergyMonitoring };
}
