/**
 * VAT Skor — all assumption values live in this single file.
 *
 * ⚠️ DEMO DATA. Every number below is an ILLUSTRATIVE PLACEHOLDER, not a
 * measured or published statistic. They exist only so the demo can run.
 * The project owner will replace them with (anonymised) VAT energy-audit data.
 * Values marked "PLACEHOLDER" in particular must be checked before any real use.
 */

export type SectorId = "seramik" | "sut" | "otomotiv";
export type ProductionUnit = "ton" | "adet";

export interface SectorBenchmark {
  id: SectorId;
  name: string;
  unit: ProductionUnit;
  /** Electricity specific consumption, kWh per production unit. */
  electricity: { p10: number; median: number; p90: number };
  /** Thermal (natural gas) specific consumption, kWh per production unit. */
  thermal: { p10: number; median: number; p90: number };
  /** Total specific energy consumption (ÖET), kWh per production unit. */
  total: { p10: number; median: number; p90: number };
}

/** PLACEHOLDER sector distributions (best 10%, median, worst 10%). */
export const SECTORS: Record<SectorId, SectorBenchmark> = {
  seramik: {
    id: "seramik",
    name: "Seramik",
    unit: "ton",
    electricity: { p10: 90, median: 120, p90: 170 },
    thermal: { p10: 800, median: 1100, p90: 1550 },
    total: { p10: 900, median: 1220, p90: 1700 },
  },
  sut: {
    id: "sut",
    name: "Süt ve süt ürünleri",
    unit: "ton",
    electricity: { p10: 60, median: 90, p90: 140 },
    thermal: { p10: 170, median: 250, p90: 360 },
    total: { p10: 240, median: 340, p90: 490 },
  },
  otomotiv: {
    id: "otomotiv",
    name: "Otomotiv yan sanayi",
    unit: "ton",
    electricity: { p10: 650, median: 900, p90: 1300 },
    thermal: { p10: 230, median: 350, p90: 520 },
    total: { p10: 900, median: 1250, p90: 1800 },
  },
};

export const SECTOR_IDS = Object.keys(SECTORS) as SectorId[];

/** Physical constants and factors. */
export const FACTORS = {
  /**
   * Natural gas lower heating value, kWh/Sm³.
   * PLACEHOLDER: 8,250 kcal/Sm³ ≈ 9.59 kWh/Sm³. Confirm against the supplier's value.
   */
  naturalGasLhvKwhPerSm3: 9.59,
  /** IPCC 2006 default emission factor for natural gas, kg CO₂ per TJ. */
  naturalGasKgCo2PerTj: 56_100,
  /**
   * Grid electricity emission factor, kg CO₂ per kWh.
   * PLACEHOLDER: enter the current official national grid factor here.
   */
  gridKgCo2PerKwh: 0.44,
} as const;

/** PLACEHOLDER energy prices used for TL savings estimates. */
export const PRICES = {
  electricityTlPerKwh: 4.0,
  naturalGasTlPerSm3: 15.0,
} as const;

export type Grade = "A" | "B" | "C" | "D" | "E" | "F" | "G";
export const GRADES: Grade[] = ["A", "B", "C", "D", "E", "F", "G"];

/**
 * Upper bound of (facility ÖET / sector median) for each grade.
 * Anything above the F bound is G. (From CLAUDE.md, section 5 — first draft.)
 */
export const GRADE_THRESHOLDS: Record<Exclude<Grade, "G">, number> = {
  A: 0.75,
  B: 0.9,
  C: 1.05,
  D: 1.2,
  E: 1.35,
  F: 1.5,
};

/**
 * Good-practice bonus: each practice reduces the ratio used for the overall
 * grade by this fraction (PLACEHOLDER: 2% each).
 */
export const PRACTICE_BONUS = {
  wasteHeatRecovery: 0.02,
  energyMonitoring: 0.02,
} as const;

/** Grade shown for the "practices" sub-score, by number of good practices (0–2). */
export const PRACTICE_GRADES: Grade[] = ["E", "C", "A"];

export type ProjectCondition = {
  sectors?: SectorId[];
  excludeSectors?: SectorId[];
  requires?: Partial<Record<"hasCompressedAir" | "hasWasteHeatRecovery" | "hasEnergyMonitoring", boolean>>;
};

/** Part of the factory illustration a project acts on (report "canlı fabrika" view). */
export type FactoryZone = "heat" | "air" | "monitor" | "motors" | "boiler" | "lights";

export interface ProjectRule {
  id: string;
  zone: FactoryZone;
  title: string;
  description: string;
  when: ProjectCondition;
  /** PLACEHOLDER savings as a fraction of the facility's current consumption. */
  electricitySaving: number;
  thermalSaving: number;
  /** If implementing the project adds a good practice (gives the practice bonus). */
  addsPractice?: keyof typeof PRACTICE_BONUS;
}

/**
 * Rule-based roadmap. Order = order in which projects are proposed.
 * Every project corresponds to an existing VAT service.
 */
export const PROJECT_RULES: ProjectRule[] = [
  {
    id: "firin-atik-isi",
    zone: "heat",
    title: "Fırın atık ısı geri kazanımı",
    description: "Fırın baca gazı ve soğutma havasındaki ısıyı kurutuculara geri kazandırma.",
    when: { sectors: ["seramik"], requires: { hasWasteHeatRecovery: false } },
    electricitySaving: 0,
    thermalSaving: 0.12,
    addsPractice: "wasteHeatRecovery",
  },
  {
    id: "proses-atik-isi",
    zone: "heat",
    title: "Proses atık ısı geri kazanımı",
    description: "Pastörizasyon, CIP ve soğutma gruplarından ısı geri kazanımı.",
    when: { sectors: ["sut"], requires: { hasWasteHeatRecovery: false } },
    electricitySaving: 0,
    thermalSaving: 0.1,
    addsPractice: "wasteHeatRecovery",
  },
  {
    id: "atik-isi",
    zone: "heat",
    title: "Atık ısı geri kazanımı",
    description: "Kompresör, fırın ve proses atık ısısını sıcak su / ısıtmada kullanma.",
    when: { excludeSectors: ["seramik", "sut"], requires: { hasWasteHeatRecovery: false } },
    electricitySaving: 0,
    thermalSaving: 0.08,
    addsPractice: "wasteHeatRecovery",
  },
  {
    id: "basincli-hava-kacak",
    zone: "air",
    title: "Basınçlı hava kaçak taraması",
    description: "Ultrasonik kaçak tespiti ve onarımı, basınç seviyesinin optimizasyonu.",
    when: { requires: { hasCompressedAir: true } },
    electricitySaving: 0.05,
    thermalSaving: 0,
  },
  {
    id: "enerji-izleme",
    zone: "monitor",
    title: "Enerji izleme sistemi",
    description: "Sayaç altyapısı ve anlık izleme ile tüketim sapmalarının yakalanması.",
    when: { requires: { hasEnergyMonitoring: false } },
    electricitySaving: 0.03,
    thermalSaving: 0.03,
    addsPractice: "energyMonitoring",
  },
  {
    id: "motor-vsd",
    zone: "motors",
    title: "Yüksek verimli motor ve hız kontrolü",
    description: "IE3/IE4 motor dönüşümü, pompa ve fanlarda frekans invertörü (VSD).",
    when: {},
    electricitySaving: 0.06,
    thermalSaving: 0,
  },
  {
    id: "kazan-yalitim",
    zone: "boiler",
    title: "Kazan verimliliği ve yalıtım",
    description: "Brülör ayarı, baca gazı analizi, vana ve hat yalıtımı.",
    when: {},
    electricitySaving: 0,
    thermalSaving: 0.05,
  },
  {
    id: "led",
    zone: "lights",
    title: "LED aydınlatma dönüşümü",
    description: "Üretim ve depo alanlarında LED ve gün ışığı kontrolü.",
    when: {},
    electricitySaving: 0.02,
    thermalSaving: 0,
  },
];

/** Example facilities for the "fill with sample" button. Not real customers. */
export const SAMPLE_FACILITIES: Record<
  SectorId,
  {
    production: number;
    electricityKwh: number;
    naturalGasSm3: number;
    hasCompressedAir: boolean;
    hasWasteHeatRecovery: boolean;
    hasEnergyMonitoring: boolean;
  }
> = {
  seramik: {
    production: 50_000,
    electricityKwh: 6_500_000,
    naturalGasSm3: 6_400_000,
    hasCompressedAir: true,
    hasWasteHeatRecovery: false,
    hasEnergyMonitoring: false,
  },
  sut: {
    production: 40_000,
    electricityKwh: 3_900_000,
    naturalGasSm3: 1_150_000,
    hasCompressedAir: true,
    hasWasteHeatRecovery: false,
    hasEnergyMonitoring: false,
  },
  otomotiv: {
    production: 8_000,
    electricityKwh: 8_100_000,
    naturalGasSm3: 360_000,
    hasCompressedAir: true,
    hasWasteHeatRecovery: false,
    hasEnergyMonitoring: true,
  },
};

export const DEMO_DATA_NOTICE =
  "Demo verisi — gerçek değerler VAT etüt veritabanından gelecek.";
