"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import { Activity, ArrowRight, Car, Check, Layers, Loader2, Milk, Recycle, Sparkles, Wand2, Wind } from "lucide-react";
import { SAMPLE_FACILITIES, SECTOR_IDS, SECTORS, type SectorId } from "@/config/benchmarks";
import { scoreFacility, validateInput, type FacilityInput } from "@/lib/scoring";
import { toSearchParams } from "@/lib/reportParams";
import { emitDemo, useDemoAction } from "@/lib/demoBus";
import { EnergyLabel } from "@/components/EnergyLabel";
import { GRADE_COLORS, GRADE_WORDS, gradeInk, gradeTextColor } from "@/lib/gradeColors";

type Toggle = "hasCompressedAir" | "hasWasteHeatRecovery" | "hasEnergyMonitoring";
type NumField = "production" | "electricityKwh" | "naturalGasSm3";

type FormState = {
  sector: SectorId | "";
  production: string;
  electricityKwh: string;
  naturalGasSm3: string;
} & Record<Toggle, boolean>;

const empty: FormState = {
  sector: "",
  production: "",
  electricityKwh: "",
  naturalGasSm3: "",
  hasCompressedAir: false,
  hasWasteHeatRecovery: false,
  hasEnergyMonitoring: false,
};

const SECTOR_ICONS: Record<SectorId, typeof Layers> = { seramik: Layers, sut: Milk, otomotiv: Car };

const TOGGLES: { k: Toggle; label: string; hint: string; Icon: typeof Wind }[] = [
  { k: "hasCompressedAir", label: "Basınçlı hava sistemi", hint: "Kompresör hattı var", Icon: Wind },
  { k: "hasWasteHeatRecovery", label: "Atık ısı geri kazanımı", hint: "İyi uygulama bonusu", Icon: Recycle },
  { k: "hasEnergyMonitoring", label: "Enerji izleme sistemi", hint: "İyi uygulama bonusu", Icon: Activity },
];

const ANALYSIS_STEPS = ["Sektör kıyas verisi yükleniyor", "ÖET hesaplanıyor ve kıyaslanıyor", "A'ya giden yol haritası çıkarılıyor"];

/** Accepts Turkish-style numbers: "6.500.000", "6500000" or "1234,5". */
function parseNumber(s: string): number {
  const cleaned = s.replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  return cleaned === "" ? NaN : Number(cleaned);
}

const fmtInput = (n: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(n);

function toInput(form: FormState): FacilityInput | null {
  if (!form.sector) return null;
  return {
    sector: form.sector,
    production: parseNumber(form.production),
    electricityKwh: parseNumber(form.electricityKwh || "0"),
    naturalGasSm3: parseNumber(form.naturalGasSm3 || "0"),
    hasCompressedAir: form.hasCompressedAir,
    hasWasteHeatRecovery: form.hasWasteHeatRecovery,
    hasEnergyMonitoring: form.hasEnergyMonitoring,
  };
}

export function FacilityForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<string[]>([]);
  const [analysing, setAnalysing] = useState(false);
  const [step, setStep] = useState(0);
  const fillAnim = useRef<{ stop: () => void } | null>(null);
  const unit = form.sector ? SECTORS[form.sector].unit : "ton";

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  // Live preview: score whenever the inputs are complete and valid.
  const input = toInput(form);
  let preview: ReturnType<typeof scoreFacility> | null = null;
  if (input && Number.isFinite(input.production) && validateInput(input).length === 0 && ![input.electricityKwh, input.naturalGasSm3].some(Number.isNaN)) {
    try {
      preview = scoreFacility(input);
    } catch {
      preview = null;
    }
  }

  useEffect(() => () => fillAnim.current?.stop(), []);

  // Presentation mode drives the form: fill the sample, then submit it.
  useDemoAction((a) => {
    if (a.type === "fill-sample") fillSample(a.sector);
    else if (a.type === "submit") {
      // Arriving here by stepping back: fill first, then submit.
      if (!input) {
        fillSample("seramik");
        setTimeout(() => emitDemo({ type: "submit" }), 1100);
      } else submit();
    }
  });

  function fillSample(forSector?: SectorId) {
    const sector = forSector ?? (form.sector || "seramik");
    const s = SAMPLE_FACILITIES[sector];
    setErrors([]);
    setForm((f) => ({
      ...f,
      sector,
      hasCompressedAir: s.hasCompressedAir,
      hasWasteHeatRecovery: s.hasWasteHeatRecovery,
      hasEnergyMonitoring: s.hasEnergyMonitoring,
    }));
    fillAnim.current?.stop();
    const fields: NumField[] = ["production", "electricityKwh", "naturalGasSm3"];
    fillAnim.current = animate(0, 1, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (t) =>
        setForm((f) => {
          const next = { ...f };
          for (const k of fields) next[k] = fmtInput(Math.round(s[k] * t));
          return next;
        }),
    });
  }

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!input) {
      setErrors(["Önce bir sektör seçin."]);
      return;
    }
    const errs = validateInput(input);
    if ([input.production, input.electricityKwh, input.naturalGasSm3].some(Number.isNaN)) {
      errs.unshift("Sayısal alanlara yalnızca rakam girin.");
    }
    if (errs.length) {
      setErrors(errs);
      return;
    }
    setErrors([]);
    setAnalysing(true);
    setStep(0);
    const url = `/rapor?${toSearchParams(input)}`;
    router.prefetch(url);
    ANALYSIS_STEPS.forEach((_, i) => setTimeout(() => setStep(i + 1), 450 * (i + 1)));
    setTimeout(() => router.push(url), 450 * ANALYSIS_STEPS.length + 350);
  }

  const inputCls =
    "w-full rounded-2xl border border-cream/15 bg-navy/70 px-5 pt-3 text-2xl font-semibold tabular-nums text-cream placeholder:text-cream/25 placeholder:font-normal transition focus:border-accent focus:bg-navy focus:outline-none focus:ring-4 focus:ring-accent/25";

  const numberFields: { k: NumField; label: string; unit: string; ph: string }[] = [
    { k: "production", label: "Üretim", unit: `${unit}/yıl`, ph: "50.000" },
    { k: "electricityKwh", label: "Elektrik", unit: "kWh/yıl", ph: "6.500.000" },
    { k: "naturalGasSm3", label: "Doğalgaz", unit: "Sm³/yıl", ph: "6.400.000" },
  ];

  return (
    <>
      <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
        <form data-demo="form" onSubmit={submit} noValidate className="glass space-y-10 rounded-[2rem] p-6 sm:p-10">
          {/* Sector */}
          <fieldset>
            <legend className="mb-4 flex items-center gap-3 font-display text-2xl font-bold">
              <StepDot n={1} done={!!form.sector} /> Sektörünüz
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {SECTOR_IDS.map((id) => {
                const active = form.sector === id;
                const Icon = SECTOR_ICONS[id];
                return (
                  <motion.button
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    key={id}
                    onClick={() => set("sector", id)}
                    aria-pressed={active}
                    className={`relative flex flex-col items-start gap-3 rounded-2xl border-2 p-5 text-left transition-colors ${
                      active ? "border-accent bg-accent/15 shadow-[0_0_30px_-10px_#2fb36b]" : "border-cream/10 bg-cream/[0.03] hover:border-cream/30"
                    }`}
                  >
                    <Icon className={`h-8 w-8 ${active ? "text-accent" : "text-cream/60"}`} />
                    <span className="text-lg leading-tight font-semibold">{SECTORS[id].name}</span>
                    {active && (
                      <motion.span layoutId="sector-check" className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-accent">
                        <Check className="h-4 w-4 text-navy" strokeWidth={3} />
                      </motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </fieldset>

          {/* Numbers */}
          <fieldset>
            <legend className="mb-4 flex items-center gap-3 font-display text-2xl font-bold">
              <StepDot n={2} done={!!preview} /> Son 12 aylık veriler
            </legend>
            <div className="grid gap-5 sm:grid-cols-3">
              {numberFields.map((f) => (
                <label key={f.k} className="block">
                  <span className="mb-2 block text-base font-semibold text-cream/85">{f.label}</span>
                  <span className="relative block">
                    <input inputMode="decimal" className={`${inputCls} pb-7`} placeholder={f.ph} value={form[f.k]} onChange={(e) => set(f.k, e.target.value)} />
                    <span className="pointer-events-none absolute bottom-2 left-5 text-sm text-cream/45">{f.unit}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Practices */}
          <fieldset>
            <legend className="mb-4 flex items-center gap-3 font-display text-2xl font-bold">
              <StepDot n={3} done={TOGGLES.some((t) => form[t.k])} /> Tesis uygulamaları
              <span className="text-base font-normal text-cream/50">(isteğe bağlı)</span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {TOGGLES.map((t) => {
                const on = form[t.k];
                return (
                  <button
                    type="button"
                    key={t.k}
                    role="switch"
                    aria-checked={on}
                    onClick={() => set(t.k, !on)}
                    className={`flex flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                      on ? "border-accent bg-accent/15" : "border-cream/10 bg-cream/[0.03] hover:border-cream/30"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <t.Icon className={`h-7 w-7 ${on ? "text-accent" : "text-cream/55"}`} />
                      <span className={`relative h-7 w-12 rounded-full transition-colors ${on ? "bg-accent" : "bg-cream/15"}`}>
                        <motion.span
                          className="absolute top-1 h-5 w-5 rounded-full bg-white shadow"
                          animate={{ left: on ? 24 : 4 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </span>
                    </div>
                    <span>
                      <span className="block text-base leading-tight font-semibold">{t.label}</span>
                      <span className="text-sm text-cream/50">{t.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <AnimatePresence>
            {errors.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                role="alert"
                className="rounded-2xl border border-grade-g/60 bg-grade-g/15 px-5 py-4 text-lg"
              >
                {errors.map((e) => (
                  <p key={e}>{e}</p>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap gap-4">
            <button
              type="submit"
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-accent px-8 py-4 font-display text-xl font-bold text-navy shadow-[0_10px_40px_-10px_#2fb36b] transition hover:-translate-y-0.5"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative">Notumu hesapla</span>
              <ArrowRight className="relative h-6 w-6 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => fillSample()}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-orange/60 px-6 py-4 font-display text-lg font-semibold text-orange transition hover:bg-orange/10"
            >
              <Wand2 className="h-5 w-5" /> Örnek tesisle doldur
            </button>
          </div>
        </form>

        {/* Live preview */}
        <aside className="glass sticky top-24 rounded-[2rem] p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <span className="flex items-center gap-2 font-display text-xl font-bold">
              <Sparkles className="h-5 w-5 text-accent" /> Canlı önizleme
            </span>
            <span className="flex items-center gap-2 text-sm text-cream/55">
              <span className={`h-2 w-2 rounded-full ${preview ? "bg-accent shadow-[0_0_10px_#2fb36b]" : "bg-cream/30"}`} />
              {preview ? "Hesaplanıyor" : "Veri bekleniyor"}
            </span>
          </div>
          <AnimatePresence mode="wait">
            {preview ? (
              <motion.div key="p" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="flex items-center gap-5">
                  <motion.div
                    key={preview.grade}
                    initial={{ scale: 0.6, rotate: -8 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 16 }}
                    className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl font-display text-6xl font-bold"
                    style={{
                      background: GRADE_COLORS[preview.grade],
                      color: gradeTextColor(preview.grade),
                      boxShadow: `0 16px 50px -14px ${GRADE_COLORS[preview.grade]}`,
                    }}
                  >
                    {preview.grade}
                  </motion.div>
                  <div>
                    <p className="text-sm text-cream/60">ÖET</p>
                    <p className="font-display text-3xl font-bold tabular-nums">
                      {fmtInput(preview.sec)} <span className="text-base text-cream/60">kWh/{unit}</span>
                    </p>
                    <p className="text-base font-semibold" style={{ color: gradeInk(preview.grade) }}>
                      {GRADE_WORDS[preview.grade]}
                    </p>
                  </div>
                </div>
                <EnergyLabel highlight={preview.grade} className="mt-7 text-[13px]" />
              </motion.div>
            ) : (
              <motion.div key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <EnergyLabel className="text-[13px] opacity-40 grayscale" />
                <p className="mt-6 text-center text-lg text-cream/60">
                  Veri girdikçe notunuz burada <strong className="text-cream">canlanacak</strong>.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      {/* Analysis overlay */}
      <AnimatePresence>
        {analysing && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy/85 p-6 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass w-full max-w-lg rounded-[2rem] p-10 text-center">
              <div className="relative mx-auto h-24 w-24">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent/30" />
                <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-accent to-grade-a">
                  <Loader2 className="h-12 w-12 animate-spin text-white" />
                </span>
              </div>
              <h2 className="mt-6 text-3xl font-bold">Tesisiniz analiz ediliyor</h2>
              <ul className="mt-6 space-y-3 text-left text-lg">
                {ANALYSIS_STEPS.map((s, i) => (
                  <li key={s} className={`flex items-center gap-3 transition-opacity ${step > i ? "opacity-100" : "opacity-35"}`}>
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full ${step > i ? "bg-accent" : "bg-cream/10"}`}>
                      {step > i ? <Check className="h-4 w-4 text-navy" strokeWidth={3} /> : <Loader2 className="h-4 w-4 animate-spin" />}
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function StepDot({ n, done }: { n: number; done: boolean }) {
  return (
    <span
      className={`flex h-9 w-9 items-center justify-center rounded-full text-base transition-colors ${
        done ? "bg-accent text-navy" : "border-2 border-cream/25 text-cream/70"
      }`}
    >
      {done ? <Check className="h-5 w-5" strokeWidth={3} /> : n}
    </span>
  );
}
