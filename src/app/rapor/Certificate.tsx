"use client";

import { AnimatePresence, motion } from "motion/react";
import { Award, Printer, X } from "lucide-react";
import { useEffect } from "react";
import { GRADES } from "@/config/benchmarks";
import type { ScoreResult } from "@/lib/scoring";
import { GRADE_COLORS, gradeTextColor } from "@/lib/gradeColors";
import { toSearchParams } from "@/lib/reportParams";
import { QrCode } from "@/components/QrCode";

const nf = (n: number, d = 0) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
const df = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric" });

/** Short, stable demo document number derived from the inputs (not a real registry id). */
function docNumber(r: ScoreResult): string {
  const key = JSON.stringify(r.input);
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return `DEMO-${r.input.sector.slice(0, 3).toUpperCase()}-${h.toString(36).toUpperCase().slice(0, 6)}`;
}

/**
 * "Tesis Enerji Performans Belgesi": the factory counterpart of a building's
 * energy certificate. Always rendered as a light paper document, in both themes.
 */
export function Certificate({ r, open, onClose }: { r: ScoreResult; open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const issued = new Date();
  const validUntil = new Date(issued);
  validUntil.setFullYear(issued.getFullYear() + 1);
  const unit = r.sector.unit;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#06101a]/80 p-4 backdrop-blur-md sm:items-center sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Tesis Enerji Performans Belgesi"
        >
          <div style={{ perspective: 1600 }} className="w-full max-w-3xl">
            <motion.div
              initial={{ rotateY: -95, scale: 0.85, opacity: 0 }}
              animate={{ rotateY: 0, scale: 1, opacity: 1 }}
              exit={{ rotateY: 60, scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative overflow-hidden rounded-3xl bg-[#fbfaf6] text-[#0f2233] shadow-[0_40px_120px_-30px_rgba(0,0,0,.8)]"
            >
              {/* guilloche-like background pattern */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    "repeating-radial-gradient(circle at 85% 15%, #2462ab 0 1px, transparent 1px 14px), repeating-radial-gradient(circle at 10% 90%, #1a9850 0 1px, transparent 1px 16px)",
                }}
              />
              <div className="h-3 energy-gradient" />

              <div className="relative p-6 sm:p-10">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold tracking-[0.25em] text-[#2462ab] uppercase">VAT Skor</p>
                    <h2 className="mt-1 text-2xl leading-tight font-bold sm:text-3xl">Tesis Enerji Performans Belgesi</h2>
                    <p className="mt-1 text-sm text-[#0f2233]/60">Sanayi tesisleri için sektörel kıyaslamalı enerji notu</p>
                  </div>
                  <button onClick={onClose} aria-label="Kapat" className="no-print rounded-full p-2 transition hover:bg-black/5">
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="mt-8 grid gap-8 sm:grid-cols-[1fr_auto]">
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    <Field label="Sektör" value={r.sector.name} />
                    <Field label="Belge no" value={docNumber(r)} mono />
                    <Field label="Yıllık üretim" value={`${nf(r.input.production)} ${unit}`} />
                    <Field label="Toplam enerji" value={`${nf(r.totalEnergyKwh / 1000)} MWh`} />
                    <Field label="ÖET" value={`${nf(r.sec)} kWh/${unit}`} />
                    <Field label="Sektör medyanı" value={`${nf(r.sector.total.median)} kWh/${unit}`} />
                    <Field label="Karbon yoğunluğu" value={`${nf(r.subScores.carbon.value, 3)} tCO₂/${unit}`} />
                    <Field label="Yıllık emisyon" value={`${nf(r.totalTCo2)} tCO₂`} />
                    <Field label="Düzenleme tarihi" value={df.format(issued)} />
                    <Field label="Geçerlilik" value={df.format(validUntil)} />
                  </dl>

                  {/* Mini label with arrow */}
                  <div className="mx-auto w-56">
                    {GRADES.map((g, i) => (
                      <div key={g} className="relative mb-1 flex h-7 items-center">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ delay: 0.35 + i * 0.06 }}
                          className="flex h-full origin-left items-center pl-2 text-sm font-bold"
                          style={{
                            width: `${46 + i * 8}%`,
                            background: GRADE_COLORS[g],
                            color: gradeTextColor(g),
                            clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)",
                          }}
                        >
                          {g}
                        </motion.div>
                        {g === r.grade && (
                          <motion.div
                            initial={{ x: 30, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 1, type: "spring" }}
                            className="absolute right-0 flex h-9 items-center bg-[#0f2233] pr-3 pl-5 text-xl font-bold text-white"
                            style={{ clipPath: "polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%)" }}
                          >
                            {g}
                          </motion.div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#0f2233]/10 pt-6">
                  <div className="flex items-center gap-4">
                    <QrCode value={`/rapor?${toSearchParams(r.input)}`} className="w-20 shrink-0" dark="#0f2233" light="#fbfaf6" label="Raporun QR kodu" />
                    <p className="max-w-sm text-xs text-[#0f2233]/55">
                      <span className="block font-semibold text-[#0f2233]/75">Doğrulama: kodu okutun, rapor açılsın.</span>
                      Not, ÖET&apos;in sektör medyanına oranından verilir. Bu belge örnek (demo) verilerle üretilmiştir ve resmî bir belge
                      değildir.
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-2 rounded-xl bg-[#0f2233] px-4 py-2 text-sm font-bold text-white"
                  >
                    <Printer className="h-4 w-4" /> Yazdır
                  </button>
                </div>
              </div>

              {/* Seal */}
              <motion.div
                initial={{ scale: 2.2, rotate: -30, opacity: 0 }}
                animate={{ scale: 1, rotate: -14, opacity: 1 }}
                transition={{ delay: 1.3, type: "spring", stiffness: 260, damping: 14 }}
                className="pointer-events-none absolute top-5 right-20 hidden h-24 w-24 sm:flex sm:right-24 flex-col items-center justify-center rounded-full border-4 border-dashed text-center"
                style={{ borderColor: GRADE_COLORS[r.grade], color: `color-mix(in srgb, ${GRADE_COLORS[r.grade]} 60%, #000)` }}
              >
                <Award className="h-7 w-7" />
                <span className="text-[10px] font-black tracking-widest">ÖRNEK</span>
                <span className="text-[10px] font-black tracking-widest">DEMO</span>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold tracking-wider text-[#0f2233]/50 uppercase">{label}</dt>
      <dd className={`mt-0.5 text-base font-bold ${mono ? "font-mono text-sm" : ""}`}>{value}</dd>
    </div>
  );
}
