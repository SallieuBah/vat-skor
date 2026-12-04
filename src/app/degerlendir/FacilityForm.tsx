"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SAMPLE_FACILITIES, SECTOR_IDS, SECTORS, type SectorId } from "@/config/benchmarks";
import { validateInput, type FacilityInput } from "@/lib/scoring";
import { toSearchParams } from "@/lib/reportParams";

type FormState = {
  sector: SectorId | "";
  production: string;
  electricityKwh: string;
  naturalGasSm3: string;
  hasCompressedAir: boolean;
  hasWasteHeatRecovery: boolean;
  hasEnergyMonitoring: boolean;
};

const empty: FormState = {
  sector: "",
  production: "",
  electricityKwh: "",
  naturalGasSm3: "",
  hasCompressedAir: false,
  hasWasteHeatRecovery: false,
  hasEnergyMonitoring: false,
};

/** Accepts Turkish-style numbers: "6.500.000" or "6500000" or "1234,5". */
function parseNumber(s: string): number {
  const cleaned = s.replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  return cleaned === "" ? NaN : Number(cleaned);
}

function formatForInput(n: number): string {
  return new Intl.NumberFormat("tr-TR").format(n);
}

const inputCls =
  "w-full rounded-xl border border-white/15 bg-navy px-4 py-3 text-xl text-cream placeholder:text-cream/30 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40";

export function FacilityForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<string[]>([]);
  const unit = form.sector ? SECTORS[form.sector].unit : "ton";

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  function fillSample() {
    const sector = form.sector || "seramik";
    const s = SAMPLE_FACILITIES[sector];
    setForm({
      sector,
      production: formatForInput(s.production),
      electricityKwh: formatForInput(s.electricityKwh),
      naturalGasSm3: formatForInput(s.naturalGasSm3),
      hasCompressedAir: s.hasCompressedAir,
      hasWasteHeatRecovery: s.hasWasteHeatRecovery,
      hasEnergyMonitoring: s.hasEnergyMonitoring,
    });
    setErrors([]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.sector) {
      setErrors(["Bir sektör seçin."]);
      return;
    }
    const input: FacilityInput = {
      sector: form.sector,
      production: parseNumber(form.production),
      electricityKwh: parseNumber(form.electricityKwh || "0"),
      naturalGasSm3: parseNumber(form.naturalGasSm3 || "0"),
      hasCompressedAir: form.hasCompressedAir,
      hasWasteHeatRecovery: form.hasWasteHeatRecovery,
      hasEnergyMonitoring: form.hasEnergyMonitoring,
    };
    const errs = validateInput(input);
    if ([input.production, input.electricityKwh, input.naturalGasSm3].some(Number.isNaN)) {
      errs.unshift("Sayısal alanlara yalnızca rakam girin.");
    }
    if (errs.length) {
      setErrors(errs);
      return;
    }
    router.push(`/rapor?${toSearchParams(input)}`);
  }

  const toggles: { k: "hasCompressedAir" | "hasWasteHeatRecovery" | "hasEnergyMonitoring"; label: string }[] = [
    { k: "hasCompressedAir", label: "Basınçlı hava sistemi var" },
    { k: "hasWasteHeatRecovery", label: "Atık ısı geri kazanımı var" },
    { k: "hasEnergyMonitoring", label: "Enerji izleme sistemi var" },
  ];

  return (
    <form onSubmit={submit} className="space-y-8" noValidate>
      <fieldset>
        <legend className="mb-3 font-display text-xl font-bold">1. Sektör</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {SECTOR_IDS.map((id) => {
            const active = form.sector === id;
            return (
              <button
                type="button"
                key={id}
                onClick={() => set("sector", id)}
                aria-pressed={active}
                className={`rounded-xl border-2 px-4 py-4 text-left text-lg font-semibold transition ${
                  active ? "border-accent bg-accent/15 text-cream" : "border-white/15 text-cream/80 hover:border-white/40"
                }`}
              >
                {SECTORS[id].name}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="grid gap-6 sm:grid-cols-3">
        <legend className="mb-3 font-display text-xl font-bold">2. Yıllık veriler</legend>
        <label className="block">
          <span className="mb-2 block text-base text-cream/75">Üretim miktarı ({unit}/yıl)</span>
          <input
            inputMode="decimal"
            className={inputCls}
            placeholder="ör. 50.000"
            value={form.production}
            onChange={(e) => set("production", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-base text-cream/75">Elektrik tüketimi (kWh/yıl)</span>
          <input
            inputMode="decimal"
            className={inputCls}
            placeholder="ör. 6.500.000"
            value={form.electricityKwh}
            onChange={(e) => set("electricityKwh", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-base text-cream/75">Doğalgaz tüketimi (Sm³/yıl)</span>
          <input
            inputMode="decimal"
            className={inputCls}
            placeholder="ör. 6.400.000"
            value={form.naturalGasSm3}
            onChange={(e) => set("naturalGasSm3", e.target.value)}
          />
        </label>
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-display text-xl font-bold">
          3. Tesis uygulamaları <span className="text-base font-normal text-cream/60">(isteğe bağlı)</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {toggles.map((t) => (
            <label
              key={t.k}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-4 text-lg transition ${
                form[t.k] ? "border-accent bg-accent/15" : "border-white/15 hover:border-white/40"
              }`}
            >
              <input
                type="checkbox"
                checked={form[t.k]}
                onChange={(e) => set(t.k, e.target.checked)}
                className="h-6 w-6 accent-[#2fb36b]"
              />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      {errors.length > 0 && (
        <div role="alert" className="rounded-xl border border-grade-g/60 bg-grade-g/15 px-5 py-4 text-lg">
          {errors.map((e) => (
            <p key={e}>{e}</p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          className="rounded-xl bg-accent px-8 py-4 font-display text-xl font-bold text-navy hover:brightness-110"
        >
          Notumu hesapla →
        </button>
        <button
          type="button"
          onClick={fillSample}
          className="rounded-xl border-2 border-orange/60 px-6 py-4 font-display text-lg font-semibold text-orange hover:bg-orange/10"
        >
          Örnek tesisle doldur
        </button>
      </div>
    </form>
  );
}
