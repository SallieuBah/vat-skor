"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Activity, Check, Factory, Fan, Flame, Lightbulb, MousePointerClick, Wind, Zap, type LucideIcon } from "lucide-react";
import type { FactoryZone, Grade } from "@/config/benchmarks";
import type { FacilityInput, ScoreResult } from "@/lib/scoring";
import { GradeBadge } from "@/components/GradeBadge";
import { useDemoAction } from "@/lib/demoBus";

type ZoneKey = FactoryZone | "grid" | "gas";

const GREEN = "#2fb36b";
const WARN = "#f28c28";
const HEAT = "#f46d43";

const ZONE_INFO: Record<ZoneKey, { title: string; Icon: LucideIcon; idle: string; done: string }> = {
  grid: { title: "Şebeke elektriği", Icon: Zap, idle: "Tesisin elektrik tüketimi, sektör medyanıyla kıyaslanır.", done: "" },
  gas: { title: "Doğalgaz", Icon: Flame, idle: "Fırın ve kazanlarda yakılan doğalgaz, ısıl enerji skorunu belirler.", done: "" },
  heat: {
    title: "Baca ve atık ısı",
    Icon: Flame,
    idle: "Baca gazıyla dışarı atılan ısı, geri kazanılabilecek bir enerji kaynağıdır.",
    done: "Atık ısı geri kazanılıyor: bacadan kaçan ısı prosese geri dönüyor.",
  },
  boiler: {
    title: "Fırın / kazan",
    Icon: Factory,
    idle: "Brülör ayarı ve yalıtım eksikleri ısıl kayıplara yol açar.",
    done: "Kazan ayarlandı ve hatlar yalıtıldı.",
  },
  motors: {
    title: "Motorlar, pompalar, fanlar",
    Icon: Fan,
    idle: "Sabit hızda çalışan motorlar gereğinden fazla elektrik çeker.",
    done: "Yüksek verimli motor ve hız kontrolü devrede.",
  },
  air: {
    title: "Basınçlı hava",
    Icon: Wind,
    idle: "Kaçaklar ve yüksek basınç, kompresörün boşa çalışmasına neden olur.",
    done: "Kaçaklar giderildi, basınç optimize edildi.",
  },
  monitor: {
    title: "Enerji izleme",
    Icon: Activity,
    idle: "Ölçülmeyen tüketim yönetilemez; sapmalar fark edilmez.",
    done: "Tüketim anlık izleniyor, sapmalar hemen yakalanıyor.",
  },
  lights: {
    title: "Aydınlatma",
    Icon: Lightbulb,
    idle: "Eski tip armatürler gereğinden fazla enerji tüketir.",
    done: "LED dönüşümü tamamlandı.",
  },
};

export interface FactoryTwinProps {
  r: ScoreResult;
  input: FacilityInput;
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
  projectTl: ReadonlyMap<string, number>;
}

/**
 * "Canlı fabrika": an animated plant drawing whose parts react to the selected
 * roadmap projects. Click a part to see its sub-score and projects.
 */
export function FactoryTwin({ r, input, selected, onToggle, projectTl }: FactoryTwinProps) {
  const [zone, setZone] = useState<ZoneKey>("heat");

  useDemoAction((a) => {
    if (a.type === "factory-zone") setZone(a.zone as ZoneKey);
  });

  const projectsIn = (z: ZoneKey) => r.roadmap.filter((s) => s.project.zone === z);
  const isActive = (z: ZoneKey) =>
    projectsIn(z).some((s) => selected.has(s.project.id)) ||
    (z === "heat" && input.hasWasteHeatRecovery) ||
    (z === "monitor" && input.hasEnergyMonitoring);
  const hasPotential = (z: ZoneKey) => !isActive(z) && projectsIn(z).length > 0;

  const heatOn = isActive("heat");
  const boilerOn = isActive("boiler");
  const motorsOn = isActive("motors");
  const airOn = isActive("air");
  const monitorOn = isActive("monitor");
  const lightsOn = isActive("lights");
  const hasAir = input.hasCompressedAir;
  const hasGas = input.naturalGasSm3 > 0;

  const zoneProps = (z: ZoneKey) => ({
    onClick: () => setZone(z),
    onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && setZone(z),
    role: "button",
    tabIndex: 0,
    "aria-label": ZONE_INFO[z].title,
    "aria-pressed": zone === z,
    className: `cursor-pointer outline-none transition-opacity ${zone === z ? "" : "hover:opacity-80"}`,
  });

  const ring = (x: number, y: number, w: number, h: number, z: ZoneKey) =>
    zone === z ? (
      <motion.rect
        layoutId="zone-ring"
        x={x}
        y={y}
        width={w}
        height={h}
        rx={14}
        fill="none"
        stroke="var(--c-accent)"
        strokeWidth={3}
        strokeDasharray="8 6"
        className="flow-dash"
      />
    ) : null;

  const badge = (x: number, y: number, z: ZoneKey) =>
    hasPotential(z) ? (
      <g transform={`translate(${x} ${y})`}>
        <circle r={13} fill={WARN} className="pulse-dot" />
        <circle r={13} fill={WARN} />
        <text textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={800} fill="#0c1a26">
          !
        </text>
      </g>
    ) : isActive(z) ? (
      <g transform={`translate(${x} ${y})`}>
        <circle r={13} fill={GREEN} />
        <path d="M-6 0 l4 4 l8 -8" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null;

  const info = ZONE_INFO[zone];
  const zoneProjects = projectsIn(zone);
  const sub: { label: string; grade: Grade } | null =
    zone === "grid" || zone === "motors" || zone === "lights" || zone === "air" || zone === "monitor"
      ? { label: "Elektrik alt skoru", grade: r.subScores.electricity.grade }
      : { label: "Isıl enerji alt skoru", grade: r.subScores.thermal.grade };

  const ink = "var(--c-fg)";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.7fr_1fr]" data-demo="factory">
      <div className="relative overflow-hidden rounded-3xl border border-cream/10 bg-navy/60 p-2 sm:p-4">
        <svg viewBox="0 0 960 470" className="h-auto w-full select-none" role="group" aria-label="Canlı fabrika çizimi">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--c-blue)" stopOpacity="0.12" />
              <stop offset="1" stopColor="var(--c-blue)" stopOpacity="0" />
            </linearGradient>
            <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <rect x="0" y="0" width="960" height="410" fill="url(#sky)" />
          <line x1="0" y1="410" x2="960" y2="410" stroke={ink} strokeOpacity="0.25" strokeWidth="2" />

          {/* ── Grid electricity ─────────────────────── */}
          <g {...zoneProps("grid")}>
            <rect x="20" y="70" width="190" height="345" fill="transparent" />
            {ring(22, 72, 186, 340, "grid")}
            <g stroke={ink} strokeOpacity="0.7" strokeWidth="3" fill="none">
              <path d="M55 410 L85 110 L115 410" />
              <path d="M65 300 L105 300 M72 220 L98 220 M78 160 L92 160 M60 300 L98 220 M110 300 L72 220" strokeWidth="2" />
              <path d="M60 130 L110 130" />
            </g>
            <path d="M110 130 C 160 150, 190 190, 232 232" stroke="#f2c94c" strokeOpacity="0.35" strokeWidth="3" fill="none" />
            <path d="M110 130 C 160 150, 190 190, 232 232" stroke="#f2c94c" strokeWidth="3" fill="none" strokeDasharray="6 12" className="flow-dash" />
            <text x="115" y="445" textAnchor="middle" fontSize="15" fontWeight="600" fill={ink} fillOpacity="0.7">
              Şebeke elektriği
            </text>
          </g>

          {/* ── Natural gas pipe ─────────────────────── */}
          {hasGas && (
            <g {...zoneProps("gas")}>
              <rect x="150" y="412" width="230" height="50" fill="transparent" />
              {ring(150, 410, 235, 55, "gas")}
              <path d="M160 432 L300 432 L300 392" stroke={WARN} strokeOpacity="0.35" strokeWidth="9" fill="none" strokeLinejoin="round" />
              <path d="M160 432 L300 432 L300 392" stroke={WARN} strokeWidth="4" fill="none" strokeDasharray="8 10" className="flow-dash" strokeLinejoin="round" />
              <text x="230" y="455" textAnchor="middle" fontSize="14" fontWeight="600" fill={WARN}>
                Doğalgaz
              </text>
            </g>
          )}

          {/* ── Building shell + sawtooth roof ───────── */}
          <path
            d="M232 410 L232 190 L232 190 L292 140 L292 190 L352 140 L352 190 L412 140 L412 190 L472 140 L472 190 L532 140 L532 190 L592 140 L592 190 L652 140 L652 190 L712 140 L712 190 L772 140 L772 190 L832 140 L832 190 L892 140 L892 190 L920 190 L920 410 Z"
            fill="var(--c-surface)"
            fillOpacity="0.9"
            stroke={ink}
            strokeOpacity="0.35"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* ── Lights ───────────────────────────────── */}
          <g {...zoneProps("lights")}>
            <rect x="440" y="192" width="350" height="50" fill="transparent" />
            {ring(440, 194, 350, 48, "lights")}
            {[480, 580, 680, 760].map((x) => (
              <g key={x}>
                <line x1={x} y1="192" x2={x} y2="212" stroke={ink} strokeOpacity="0.4" strokeWidth="2" />
                <circle cx={x} cy="220" r="14" fill={lightsOn ? "#e8fff1" : "#f2c94c"} opacity="0.35" filter="url(#soft-glow)" />
                <circle cx={x} cy="220" r="8" fill={lightsOn ? "#e8fff1" : "#f2c94c"} fillOpacity={lightsOn ? 1 : 0.75} />
              </g>
            ))}
            {badge(800, 210, "lights")}
          </g>

          {/* ── Chimney + heat ───────────────────────── */}
          <g {...zoneProps("heat")}>
            <rect x="282" y="0" width="200" height="190" fill="transparent" />
            {ring(276, 4, 210, 186, "heat")}
            <rect x="300" y="60" width="34" height="130" fill="var(--c-surface-2)" stroke={ink} strokeOpacity="0.4" strokeWidth="2" />
            <rect x="296" y="54" width="42" height="12" rx="3" fill={ink} fillOpacity="0.35" />
            <AnimatePresence mode="wait">
              {heatOn ? (
                <motion.g key="rec" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {[0, 1].map((i) => (
                    <path key={i} d={`M${312 + i * 10} 50 q -6 -12 0 -24 q 6 -12 0 -24`} stroke={ink} strokeOpacity="0.25" strokeWidth="3" fill="none" className="heat-rise" style={{ animationDelay: `${i * 0.8}s` }} />
                  ))}
                  <path d="M334 100 L420 100 L420 188" stroke={GREEN} strokeOpacity="0.3" strokeWidth="10" fill="none" strokeLinejoin="round" />
                  <path d="M334 100 L420 100 L420 188" stroke={GREEN} strokeWidth="4" fill="none" strokeDasharray="8 10" className="flow-dash" strokeLinejoin="round" />
                  <path d="M410 176 L420 190 L430 176" stroke={GREEN} strokeWidth="4" fill="none" strokeLinecap="round" />
                  <text x="440" y="96" fontSize="14" fontWeight="700" fill={GREEN}>
                    Geri kazanılan ısı
                  </text>
                </motion.g>
              ) : (
                <motion.g key="loss" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {[0, 1, 2].map((i) => (
                    <path
                      key={i}
                      d={`M${306 + i * 11} 50 q -8 -12 0 -24 q 8 -12 0 -24`}
                      stroke={HEAT}
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                      className="heat-rise"
                      style={{ animationDelay: `${i * 0.5}s` }}
                    />
                  ))}
                  <text x="350" y="40" fontSize="14" fontWeight="700" fill={HEAT}>
                    Kaçan ısı
                  </text>
                </motion.g>
              )}
            </AnimatePresence>
            {badge(350, 70, "heat")}
          </g>

          {/* ── Kiln / boiler ────────────────────────── */}
          <g {...zoneProps("boiler")}>
            <rect x="244" y="270" width="176" height="135" fill="transparent" />
            {ring(244, 268, 176, 136, "boiler")}
            <rect
              x="258"
              y="290"
              width="148"
              height="100"
              rx="14"
              fill="var(--c-surface-2)"
              stroke={boilerOn ? GREEN : ink}
              strokeOpacity={boilerOn ? 1 : 0.45}
              strokeWidth={boilerOn ? 6 : 2.5}
              strokeDasharray={boilerOn ? "2 5" : undefined}
            />
            <path d="M317 190 L317 290" stroke={ink} strokeOpacity="0.35" strokeWidth="6" />
            <path d="M332 372 c -22 -8 -22 -36 0 -52 c 0 16 14 18 14 30 c 6 -6 6 -12 4 -18 c 14 12 12 36 -18 40 z" fill={WARN} className="flame" />
            <text x="332" y="306" textAnchor="middle" fontSize="13" fontWeight="700" fill={ink} fillOpacity="0.75">
              Fırın / kazan
            </text>
            {badge(406, 290, "boiler")}
          </g>

          {/* ── Motors / fans ────────────────────────── */}
          <g {...zoneProps("motors")}>
            <rect x="440" y="270" width="250" height="135" fill="transparent" />
            {ring(440, 268, 250, 136, "motors")}
            {[490, 565, 640].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy="335" r="30" fill="var(--c-surface-2)" stroke={motorsOn ? GREEN : ink} strokeOpacity={motorsOn ? 1 : 0.45} strokeWidth="3" />
                <g className={motorsOn ? "spin-calm" : "spin-fast"} style={{ transformOrigin: `${x}px 335px`, animationDelay: `${i * -0.2}s` }}>
                  {[0, 120, 240].map((a) => (
                    <path key={a} d={`M${x} 335 q 6 -14 0 -24 q -10 6 0 24`} fill={motorsOn ? GREEN : ink} fillOpacity={motorsOn ? 0.9 : 0.6} transform={`rotate(${a} ${x} 335)`} />
                  ))}
                </g>
                <circle cx={x} cy="335" r="4" fill={ink} />
                <rect x={x - 18} y="368" width="36" height="20" rx="4" fill={ink} fillOpacity="0.2" />
              </g>
            ))}
            <text x="565" y="300" textAnchor="middle" fontSize="13" fontWeight="700" fill={ink} fillOpacity="0.75">
              Motorlar · pompalar · fanlar
            </text>
            {badge(680, 290, "motors")}
          </g>

          {/* ── Compressed air ───────────────────────── */}
          <g {...zoneProps("air")}>
            <rect x="705" y="250" width="110" height="155" fill="transparent" />
            {ring(703, 250, 112, 154, "air")}
            <g opacity={hasAir ? 1 : 0.3}>
              <rect x="718" y="330" width="86" height="56" rx="26" fill="var(--c-surface-2)" stroke={airOn ? GREEN : ink} strokeOpacity={airOn ? 1 : 0.45} strokeWidth="3" />
              <circle cx="761" cy="320" r="13" fill="var(--c-surface)" stroke={ink} strokeOpacity="0.5" strokeWidth="2" />
              <path d="M761 320 L768 313" stroke={airOn ? GREEN : WARN} strokeWidth="3" strokeLinecap="round" />
              <path d="M790 330 L790 268 L830 268" stroke={ink} strokeOpacity="0.45" strokeWidth="5" fill="none" />
              {hasAir && !airOn &&
                [0, 1, 2].map((i) => <circle key={i} cx="812" cy="268" r="5" fill={ink} fillOpacity="0.35" className="leak-puff" style={{ animationDelay: `${i * 0.45}s` }} />)}
              <text x="761" y="402" textAnchor="middle" fontSize="13" fontWeight="700" fill={ink} fillOpacity="0.75">
                {hasAir ? "Basınçlı hava" : "Basınçlı hava yok"}
              </text>
            </g>
            {badge(806, 330, "air")}
          </g>

          {/* ── Monitoring screen ────────────────────── */}
          <g {...zoneProps("monitor")}>
            <rect x="828" y="270" width="86" height="100" fill="transparent" />
            {ring(826, 272, 90, 100, "monitor")}
            <rect x="836" y="290" width="72" height="50" rx="6" fill="#0c1a26" stroke={monitorOn ? GREEN : ink} strokeOpacity={monitorOn ? 1 : 0.45} strokeWidth="3" />
            {monitorOn ? (
              <path d="M842 326 L854 318 L864 324 L876 304 L888 314 L902 300" stroke={GREEN} strokeWidth="3" fill="none" strokeDasharray="80" className="draw-line" />
            ) : (
              <text x="872" y="320" textAnchor="middle" dominantBaseline="central" fontSize="18" fontWeight="800" fill="#f3f0e8" fillOpacity="0.45">
                ?
              </text>
            )}
            <rect x="866" y="340" width="12" height="16" fill={ink} fillOpacity="0.3" />
            {badge(906, 290, "monitor")}
          </g>
        </svg>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pb-2 text-sm text-cream/55">
          <span className="inline-flex items-center gap-1.5">
            <MousePointerClick className="h-4 w-4" /> Parçalara tıklayın
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="font-bold text-orange">!</span> iyileştirme fırsatı
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 text-accent" /> uygulanmış
          </span>
        </p>
      </div>

      {/* Zone details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={zone}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl border border-cream/10 bg-navy/60 p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15">
                <info.Icon className="h-6 w-6 text-accent" />
              </span>
              <h3 className="text-2xl font-bold">{info.title}</h3>
            </div>
            {sub && <GradeBadge grade={sub.grade} />}
          </div>
          <p className="mt-4 text-lg text-cream/80">{isActive(zone) && info.done ? info.done : info.idle}</p>
          {sub && <p className="mt-2 text-sm text-cream/55">{sub.label}</p>}

          {zoneProjects.length > 0 ? (
            <ul className="mt-5 space-y-2">
              {zoneProjects.map((s) => {
                const on = selected.has(s.project.id);
                return (
                  <li key={s.project.id}>
                    <button
                      type="button"
                      onClick={() => onToggle(s.project.id)}
                      aria-pressed={on}
                      className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors ${
                        on ? "border-accent/70 bg-accent/10" : "border-cream/10 hover:border-cream/30"
                      }`}
                    >
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${on ? "border-accent bg-accent" : "border-cream/30"}`}>
                        {on && <Check className="h-4 w-4 text-navy" strokeWidth={3} />}
                      </span>
                      <span className="flex-1 font-semibold">{s.project.title}</span>
                      <span className="font-display font-bold whitespace-nowrap text-accent tabular-nums">
                        {new Intl.NumberFormat("tr-TR").format(Math.round(projectTl.get(s.project.id) ?? s.savedTl))} TL
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-5 rounded-2xl bg-cream/5 p-4 text-base text-cream/60">
              {zone === "grid" || zone === "gas"
                ? "Bu kaynağın tüketimi, aşağıdaki projelerle birlikte azalır."
                : isActive(zone)
                  ? "Bu alanda iyi uygulama zaten mevcut."
                  : "Bu tesis için bu alanda önerilen bir proje yok."}
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
