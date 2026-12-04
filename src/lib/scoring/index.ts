/**
 * VAT Skor scoring logic. Pure functions, no UI or framework imports,
 * so the same code can run in the browser, on a server or in a mobile app.
 * All assumption values come from src/config/benchmarks.ts.
 */
import {
  FACTORS,
  GRADE_THRESHOLDS,
  GRADES,
  PRACTICE_BONUS,
  PRACTICE_GRADES,
  PRICES,
  PROJECT_RULES,
  SECTORS,
  type Grade,
  type ProjectRule,
  type SectorBenchmark,
  type SectorId,
} from "../../config/benchmarks";

export interface FacilityInput {
  sector: SectorId;
  /** Annual production in the sector's unit (ton or adet). */
  production: number;
  electricityKwh: number;
  naturalGasSm3: number;
  hasCompressedAir: boolean;
  hasWasteHeatRecovery: boolean;
  hasEnergyMonitoring: boolean;
}

export interface SubScore {
  /** Facility value per production unit. */
  value: number;
  /** Sector median per production unit. */
  median: number;
  ratio: number;
  grade: Grade;
}

export interface RoadmapStep {
  project: ProjectRule;
  electricitySavedKwh: number;
  gasSavedSm3: number;
  savedTl: number;
  savedTCo2: number;
  /** Overall grade after this step (cumulative with the steps before it). */
  gradeAfter: Grade;
  ratioAfter: number;
}

export interface ScoreResult {
  input: FacilityInput;
  sector: SectorBenchmark;
  totalEnergyKwh: number;
  thermalKwh: number;
  /** Specific energy consumption (ÖET), kWh per unit. */
  sec: number;
  /** ÖET / sector median, before practice bonus. */
  rawRatio: number;
  /** Ratio used for the grade, after practice bonus. */
  ratio: number;
  grade: Grade;
  /** Percent above (+) or below (−) the sector median ÖET. */
  percentVsMedian: number;
  subScores: {
    electricity: SubScore;
    thermal: SubScore;
    carbon: SubScore;
    practices: { count: number; max: number; grade: Grade };
  };
  /** Total annual emissions, tonnes CO₂. */
  totalTCo2: number;
  roadmap: RoadmapStep[];
  reachesA: boolean;
}

/** kg CO₂ per kWh of natural gas, from the IPCC factor (kg/TJ). 1 kWh = 3.6e-6 TJ. */
export function gasKgCo2PerKwh(): number {
  return FACTORS.naturalGasKgCo2PerTj * 3.6e-6;
}

export function gasToKwh(sm3: number): number {
  return sm3 * FACTORS.naturalGasLhvKwhPerSm3;
}

export function emissionsTCo2(electricityKwh: number, gasKwh: number): number {
  return (electricityKwh * FACTORS.gridKgCo2PerKwh + gasKwh * gasKgCo2PerKwh()) / 1000;
}

/** Grade from a ratio to the sector median, using the config thresholds. */
export function gradeFromRatio(ratio: number): Grade {
  for (const g of GRADES) {
    if (g === "G") return "G";
    if (ratio <= GRADE_THRESHOLDS[g]) return g;
  }
  return "G";
}

export function practiceCount(input: Pick<FacilityInput, "hasWasteHeatRecovery" | "hasEnergyMonitoring">): number {
  return Number(input.hasWasteHeatRecovery) + Number(input.hasEnergyMonitoring);
}

export function practiceBonus(input: Pick<FacilityInput, "hasWasteHeatRecovery" | "hasEnergyMonitoring">): number {
  return (
    (input.hasWasteHeatRecovery ? PRACTICE_BONUS.wasteHeatRecovery : 0) +
    (input.hasEnergyMonitoring ? PRACTICE_BONUS.energyMonitoring : 0)
  );
}

export function validateInput(input: FacilityInput): string[] {
  const errors: string[] = [];
  if (!SECTORS[input.sector]) errors.push("Geçerli bir sektör seçin.");
  if (!(input.production > 0)) errors.push("Üretim miktarı sıfırdan büyük olmalı.");
  if (!(input.electricityKwh >= 0)) errors.push("Elektrik tüketimi negatif olamaz.");
  if (!(input.naturalGasSm3 >= 0)) errors.push("Doğalgaz tüketimi negatif olamaz.");
  if (input.electricityKwh + input.naturalGasSm3 <= 0) errors.push("En az bir enerji tüketimi girin.");
  return errors;
}

function subScore(value: number, median: number): SubScore {
  const ratio = value / median;
  return { value, median, ratio, grade: gradeFromRatio(ratio) };
}

export function projectApplies(rule: ProjectRule, input: FacilityInput): boolean {
  const { sectors, excludeSectors, requires } = rule.when;
  if (sectors && !sectors.includes(input.sector)) return false;
  if (excludeSectors && excludeSectors.includes(input.sector)) return false;
  if (requires) {
    for (const [key, expected] of Object.entries(requires)) {
      if (input[key as keyof FacilityInput] !== expected) return false;
    }
  }
  return true;
}

/** Overall ratio (after practice bonus) for given consumption and practices. */
function overallRatio(
  input: FacilityInput,
  electricityKwh: number,
  gasSm3: number,
  practices: Pick<FacilityInput, "hasWasteHeatRecovery" | "hasEnergyMonitoring">,
): number {
  const sector = SECTORS[input.sector];
  const sec = (electricityKwh + gasToKwh(gasSm3)) / input.production;
  return (sec / sector.total.median) * (1 - practiceBonus(practices));
}

/**
 * Rule-based roadmap. Projects are applied cumulatively in config order;
 * each saving is a fraction of the consumption remaining at that step.
 */
export function buildRoadmap(input: FacilityInput, onlyIds?: ReadonlySet<string>): RoadmapStep[] {
  let elec = input.electricityKwh;
  let gas = input.naturalGasSm3;
  const practices = {
    hasWasteHeatRecovery: input.hasWasteHeatRecovery,
    hasEnergyMonitoring: input.hasEnergyMonitoring,
  };
  const steps: RoadmapStep[] = [];

  for (const project of PROJECT_RULES) {
    if (!projectApplies(project, input)) continue;
    if (onlyIds && !onlyIds.has(project.id)) continue;
    const electricitySavedKwh = elec * project.electricitySaving;
    const gasSavedSm3 = gas * project.thermalSaving;
    if (electricitySavedKwh <= 0 && gasSavedSm3 <= 0) continue;

    elec -= electricitySavedKwh;
    gas -= gasSavedSm3;
    if (project.addsPractice === "wasteHeatRecovery") practices.hasWasteHeatRecovery = true;
    if (project.addsPractice === "energyMonitoring") practices.hasEnergyMonitoring = true;

    const ratioAfter = overallRatio(input, elec, gas, practices);
    steps.push({
      project,
      electricitySavedKwh,
      gasSavedSm3,
      savedTl: electricitySavedKwh * PRICES.electricityTlPerKwh + gasSavedSm3 * PRICES.naturalGasTlPerSm3,
      savedTCo2: emissionsTCo2(electricitySavedKwh, gasToKwh(gasSavedSm3)),
      gradeAfter: gradeFromRatio(ratioAfter),
      ratioAfter,
    });
  }
  return steps;
}

export interface ProjectSelectionResult {
  grade: Grade;
  ratio: number;
  electricitySavedKwh: number;
  gasSavedSm3: number;
  savedTl: number;
  savedTCo2: number;
}

/**
 * Outcome of implementing only the selected roadmap projects (in config order).
 * With no projects selected, returns the facility's current grade and zero savings.
 */
export function simulateProjects(input: FacilityInput, selectedIds: ReadonlySet<string>): ProjectSelectionResult {
  const steps = buildRoadmap(input, selectedIds);
  const start = overallRatio(input, input.electricityKwh, input.naturalGasSm3, input);
  const last = steps.at(-1);
  const sum = (f: (s: RoadmapStep) => number) => steps.reduce((a, s) => a + f(s), 0);
  return {
    grade: last ? last.gradeAfter : gradeFromRatio(start),
    ratio: last ? last.ratioAfter : start,
    electricitySavedKwh: sum((s) => s.electricitySavedKwh),
    gasSavedSm3: sum((s) => s.gasSavedSm3),
    savedTl: sum((s) => s.savedTl),
    savedTCo2: sum((s) => s.savedTCo2),
  };
}

export function scoreFacility(input: FacilityInput): ScoreResult {
  const errors = validateInput(input);
  if (errors.length) throw new Error(errors.join(" "));

  const sector = SECTORS[input.sector];
  const thermalKwh = gasToKwh(input.naturalGasSm3);
  const totalEnergyKwh = input.electricityKwh + thermalKwh;
  const sec = totalEnergyKwh / input.production;
  const rawRatio = sec / sector.total.median;
  const ratio = rawRatio * (1 - practiceBonus(input));
  const grade = gradeFromRatio(ratio);

  const totalTCo2 = emissionsTCo2(input.electricityKwh, thermalKwh);
  const carbonMedian =
    emissionsTCo2(sector.electricity.median, sector.thermal.median); // tCO₂ per unit at sector medians

  const count = practiceCount(input);
  const roadmap = buildRoadmap(input);
  const finalGrade = roadmap.length ? roadmap[roadmap.length - 1].gradeAfter : grade;

  return {
    input,
    sector,
    totalEnergyKwh,
    thermalKwh,
    sec,
    rawRatio,
    ratio,
    grade,
    percentVsMedian: (rawRatio - 1) * 100,
    subScores: {
      electricity: subScore(input.electricityKwh / input.production, sector.electricity.median),
      thermal: subScore(thermalKwh / input.production, sector.thermal.median),
      carbon: subScore(totalTCo2 / input.production, carbonMedian),
      practices: { count, max: 2, grade: PRACTICE_GRADES[count] },
    },
    totalTCo2,
    roadmap,
    reachesA: finalGrade === "A" || grade === "A",
  };
}
