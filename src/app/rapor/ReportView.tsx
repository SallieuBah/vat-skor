"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  Award,
  ArrowRight,
  Check,
  Download,
  Flame,
  Gauge,
  Info,
  Leaf,
  RotateCcw,
  Share2,
  Sparkles,
  TrendingDown,
  Wallet,
  Zap,
} from "lucide-react";
import { FACTORS, GRADES, PRICES, type Grade } from "@/config/benchmarks";
import { buildRoadmap, scoreFacility, simulateProjects, type FacilityInput, type RoadmapStep } from "@/lib/scoring";
import { EnergyLabel } from "@/components/EnergyLabel";
import { GradeBadge } from "@/components/GradeBadge";
import { CountUp, Reveal } from "@/components/motion";
import { DemoNotice } from "@/components/DemoNotice";
import { Certificate } from "./Certificate";
import { FactoryTwin } from "./FactoryTwin";
import { InvestmentPanel } from "./InvestmentPanel";
import { CarbonPanel } from "./CarbonPanel";
import { useDemoAction } from "@/lib/demoBus";
import { GRADE_COLORS, GRADE_WORDS, gradeInk, gradeTextColor } from "@/lib/gradeColors";

const nf = (n: number, d = 0) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);

export function ReportView({ input }: { input: FacilityInput }) {
  const r = useMemo(() => scoreFacility(input), [input]);
  const allIds = useMemo(() => r.roadmap.map((s) => s.project.id), [r]);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(allIds));
  const [shared, setShared] = useState(false);
  const [certOpen, setCertOpen] = useState(false);

  const sim = useMemo(() => simulateProjects(input, selected), [input, selected]);
  const subsetSteps = useMemo(() => {
    const map = new Map<string, RoadmapStep>();
    for (const s of buildRoadmap(input, selected)) map.set(s.project.id, s);
    return map;
  }, [input, selected]);
  const standalone = useMemo(() => {
    const map = new Map<string, RoadmapStep>();
    for (const id of allIds) map.set(id, buildRoadmap(input, new Set([id]))[0]);
    return map;
  }, [input, allIds]);
  const fullPotential = useMemo(() => simulateProjects(input, new Set(allIds)), [input, allIds]);
  const projectTl = useMemo(() => {
    const map = new Map<string, number>();
    for (const id of allIds) map.set(id, (selected.has(id) ? subsetSteps.get(id) : standalone.get(id))?.savedTl ?? 0);
    return map;
  }, [allIds, selected, subsetSteps, standalone]);

  useDemoAction((a) => {
    if (a.type === "roadmap-reset") setSelected(new Set());
    else if (a.type === "roadmap-all") setSelected(new Set(allIds));
    else if (a.type === "roadmap-add") setSelected((prev) => new Set(prev).add(a.id));
    else if (a.type === "cert-open") setCertOpen(true);
    else if (a.type === "cert-close") setCertOpen(false);
  });

  const unit = r.sector.unit;
  const above = r.percentVsMedian >= 0;
  const color = GRADE_COLORS[r.grade];

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard can be blocked; the demo message is still shown.
    }
    setShared(true);
    setTimeout(() => setShared(false), 8000);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 sm:px-8 lg:py-14">
      {/* Title */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Reveal>
          <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">
            Enerji Performans Raporu · {r.sector.name}
          </p>
          <h1 className="mt-1 text-4xl font-bold sm:text-6xl">Tesisinizin notu</h1>
        </Reveal>
        <DemoNotice />
      </div>

      {/* Grade hero */}
      <section data-demo="grade" className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl" style={{ background: `${color}33` }} />
        <div className="relative grid items-center gap-10 lg:grid-cols-[auto_1fr_minmax(0,0.9fr)]">
          <div className="relative mx-auto">
            <motion.span
              className="absolute inset-0 rounded-[2rem]"
              style={{ background: color }}
              initial={{ opacity: 0.6, scale: 1 }}
              animate={{ opacity: 0, scale: 1.5 }}
              transition={{ delay: 0.9, duration: 1.4, repeat: 2, ease: "easeOut" }}
            />
            <motion.div
              initial={{ scale: 0.2, rotate: -20, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 180, damping: 12 }}
              className="relative flex h-44 w-44 items-center justify-center rounded-[2rem] font-display text-[8.5rem] leading-none font-bold sm:h-52 sm:w-52 sm:text-[10rem]"
              style={{ background: color, color: gradeTextColor(r.grade), boxShadow: `0 30px 80px -20px ${color}` }}
            >
              {r.grade}
            </motion.div>
          </div>
          <div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="text-2xl font-semibold" style={{ color: gradeInk(r.grade) }}>
              {GRADE_WORDS[r.grade]}
            </motion.p>
            <p className="mt-4 text-lg text-cream/60">Özgül enerji tüketimi (ÖET)</p>
            <p className="font-display text-5xl font-bold sm:text-6xl">
              <CountUp value={r.sec} /> <span className="text-2xl text-cream/60">kWh/{unit}</span>
            </p>
            <p className="mt-4 text-2xl leading-snug">
              Sektör medyanının{" "}
              <strong className={above ? "text-orange" : "text-accent"}>
                %<CountUp value={Math.abs(r.percentVsMedian)} /> {above ? "üzerinde" : "altında"}
              </strong>{" "}
              tüketim.
            </p>
            {r.ratio !== r.rawRatio && (
              <p className="mt-2 flex items-center gap-2 text-base text-cream/60">
                <Sparkles className="h-4 w-4 text-accent" /> İyi uygulama bonusu: oran {nf(r.rawRatio, 2)} → {nf(r.ratio, 2)}
              </p>
            )}
          </div>
          <EnergyLabel highlight={r.grade} className="mx-auto w-full max-w-sm text-[14px] sm:text-[16px]" />
        </div>
      </section>

      {/* Certificate teaser */}
      <Reveal>
        <button
          type="button"
          onClick={() => setCertOpen(true)}
          className="group no-print relative flex w-full flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-r from-brand-blue to-accent p-6 text-left text-white shadow-[0_20px_60px_-25px_var(--c-blue)] transition hover:-translate-y-0.5 sm:p-8"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
          <span className="relative flex items-center gap-5">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <Award className="h-9 w-9" />
            </span>
            <span>
              <span className="block font-display text-2xl font-bold sm:text-3xl">Tesisinizin enerji kimliği hazır</span>
              <span className="text-lg text-white/85">Binaların Enerji Kimlik Belgesi gibi; fabrikalar için Tesis Enerji Performans Belgesi.</span>
            </span>
          </span>
          <span className="relative inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-display text-lg font-bold text-[#0f2233]">
            Belgeyi aç <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </span>
        </button>
      </Reveal>
      <Certificate r={r} open={certOpen} onClose={() => setCertOpen(false)} />

      {/* KPI tiles */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi Icon={Gauge} label="Toplam enerji" value={r.totalEnergyKwh / 1000} unit="MWh/yıl" color="#4f8fdc" delay={0} />
        <Kpi Icon={Leaf} label="Toplam emisyon" value={r.totalTCo2} unit="tCO₂/yıl" color="#a6d96a" delay={0.08} />
        <Kpi Icon={Wallet} label="Tasarruf potansiyeli" value={fullPotential.savedTl} unit="TL/yıl" color="#2fb36b" delay={0.16} />
        <Kpi
          Icon={TrendingDown}
          label="Hedef not"
          value={null}
          unit="tüm projelerle"
          color={GRADE_COLORS[fullPotential.grade]}
          delay={0.24}
          extra={
            <span className="flex items-center gap-2">
              <GradeBadge grade={r.grade} size="sm" /> <ArrowRight className="h-5 w-5 text-cream/50" /> <GradeBadge grade={fullPotential.grade} size="sm" />
            </span>
          }
        />
      </section>

      {/* Sector position */}
      <Reveal>
        <section className="glass rounded-[2rem] p-6 sm:p-10">
          <h2 className="text-3xl font-bold">Sektördeki konumunuz</h2>
          <p className="mt-1 text-lg text-cream/60">{r.sector.name} sektöründe ÖET dağılımı (kWh/{unit})</p>
          <SectorBar value={r.sec} p10={r.sector.total.p10} median={r.sector.total.median} p90={r.sector.total.p90} unit={unit} />
        </section>
      </Reveal>

      {/* Sub-scores */}
      <section>
        <Reveal>
          <h2 className="mb-5 text-3xl font-bold">Alt skorlar</h2>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SubCard
            Icon={Zap}
            title="Elektrik"
            grade={r.subScores.electricity.grade}
            value={r.subScores.electricity.value}
            median={r.subScores.electricity.median}
            unit={`kWh/${unit}`}
            delay={0}
          />
          <SubCard
            Icon={Flame}
            title="Isıl enerji"
            grade={r.subScores.thermal.grade}
            value={r.subScores.thermal.value}
            median={r.subScores.thermal.median}
            unit={`kWh/${unit}`}
            delay={0.08}
          />
          <SubCard
            Icon={Leaf}
            title="Karbon yoğunluğu"
            grade={r.subScores.carbon.grade}
            value={r.subScores.carbon.value}
            median={r.subScores.carbon.median}
            unit={`tCO₂/${unit}`}
            digits={3}
            delay={0.16}
          />
          <Reveal delay={0.24}>
            <div className="glass h-full rounded-3xl p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 text-lg font-bold">
                  <Sparkles className="h-5 w-5 text-cream/60" /> Uygulamalar
                </div>
                <GradeBadge grade={r.subScores.practices.grade} />
              </div>
              <p className="mt-4 font-display text-3xl font-bold">
                {r.subScores.practices.count} / {r.subScores.practices.max}
              </p>
              <ul className="mt-3 space-y-1.5 text-base">
                <PracticeItem ok={input.hasWasteHeatRecovery} label="Atık ısı geri kazanımı" />
                <PracticeItem ok={input.hasEnergyMonitoring} label="Enerji izleme sistemi" />
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Live factory */}
      <section className="glass rounded-[2rem] p-6 sm:p-10">
        <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Canlı fabrika</p>
        <h2 className="mt-1 text-4xl font-bold">Enerjiniz nereye gidiyor?</h2>
        <p className="mt-2 max-w-2xl text-lg text-cream/65">
          Tesisin bölgelerine dokunun: turuncu işaretler kayıp noktalarını, yeşil işaretler devreye alınan projeleri gösterir.
        </p>
        <div className="mt-8">
          <FactoryTwin r={r} input={input} selected={selected} onToggle={toggle} projectTl={projectTl} />
        </div>
      </section>

      {/* Interactive roadmap */}
      <section data-demo="roadmap" className="glass rounded-[2rem] p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Yol haritası</p>
            <h2 className="mt-1 text-4xl font-bold">A&apos;ya giden yol</h2>
            <p className="mt-2 max-w-2xl text-lg text-cream/65">
              Projeleri seçin ya da çıkarın, notunuzun ve kazancınızın nasıl değiştiğini anında görün. Her proje bir VAT Enerji hizmetidir.
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            <button
              onClick={() => setSelected(new Set(allIds))}
              className="rounded-full border border-cream/15 px-4 py-2 font-semibold transition hover:bg-cream/10"
            >
              Tümünü seç
            </button>
            <button
              onClick={() => setSelected(new Set())}
              className="inline-flex items-center gap-1 rounded-full border border-cream/15 px-4 py-2 font-semibold transition hover:bg-cream/10"
            >
              <RotateCcw className="h-4 w-4" /> Sıfırla
            </button>
          </div>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3">
            {r.roadmap.map((s, i) => {
              const on = selected.has(s.project.id);
              const v = (on ? subsetSteps.get(s.project.id) : standalone.get(s.project.id)) ?? s;
              return (
                <motion.button
                  key={s.project.id}
                  type="button"
                  onClick={() => toggle(s.project.id)}
                  aria-pressed={on}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  whileTap={{ scale: 0.99 }}
                  className={`flex w-full items-start gap-4 rounded-2xl border-2 p-4 text-left transition-colors sm:p-5 ${
                    on ? "border-accent/70 bg-accent/10" : "border-cream/10 bg-cream/[0.02] opacity-70 hover:opacity-100"
                  }`}
                >
                  <span
                    className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                      on ? "border-accent bg-accent" : "border-cream/30"
                    }`}
                  >
                    {on && <Check className="h-4 w-4 text-navy" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="text-lg font-bold sm:text-xl">{s.project.title}</span>
                      <span className="font-display text-lg font-bold text-accent tabular-nums">{nf(v.savedTl)} TL/yıl</span>
                    </span>
                    <span className="mt-1 block text-base text-cream/60">{s.project.description}</span>
                    <span className="mt-2 flex flex-wrap gap-2 text-sm">
                      {v.electricitySavedKwh > 0 && (
                        <Pill Icon={Zap}>{nf(v.electricitySavedKwh)} kWh</Pill>
                      )}
                      {v.gasSavedSm3 > 0 && <Pill Icon={Flame}>{nf(v.gasSavedSm3)} Sm³</Pill>}
                      <Pill Icon={Leaf}>{nf(v.savedTCo2)} tCO₂</Pill>
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Result panel */}
          <div className="sticky top-24 rounded-3xl border border-cream/10 bg-navy/70 p-6 sm:p-8">
            <p className="text-lg text-cream/60">Seçili {selected.size} projeyle</p>
            <div className="mt-4 flex items-center justify-center gap-4">
              <GradeBadge grade={r.grade} size="lg" />
              <ArrowRight className="h-10 w-10 text-cream/40" />
              <span className="relative">
              {GRADES.indexOf(sim.grade) < GRADES.indexOf(r.grade) && <Burst key={`b-${sim.grade}`} color={GRADE_COLORS[sim.grade]} />}
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={sim.grade}
                  initial={{ scale: 0.4, opacity: 0, rotate: -15 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="flex h-28 w-28 items-center justify-center rounded-3xl font-display text-7xl font-bold"
                  style={{ background: GRADE_COLORS[sim.grade], color: gradeTextColor(sim.grade), boxShadow: `0 20px 60px -15px ${GRADE_COLORS[sim.grade]}` }}
                >
                  {sim.grade}
                </motion.div>
              </AnimatePresence>
              </span>
            </div>

            <GradeLadder current={r.grade} target={sim.grade} />

            <dl className="mt-6 space-y-4">
              <div className="flex items-baseline justify-between gap-3 border-b border-cream/10 pb-3">
                <dt className="text-cream/65">Yıllık kazanç</dt>
                <dd className="font-display text-3xl font-bold text-accent">
                  <CountUp value={sim.savedTl} duration={0.6} suffix=" TL" />
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-cream/10 pb-3">
                <dt className="text-cream/65">CO₂ azaltımı</dt>
                <dd className="font-display text-2xl font-bold">
                  <CountUp value={sim.savedTCo2} duration={0.6} suffix=" t/yıl" />
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-cream/65">Yeni oran (medyana göre)</dt>
                <dd className="font-display text-2xl font-bold tabular-nums">{nf(sim.ratio, 2)}</dd>
              </div>
            </dl>

            {sim.grade !== "A" && selected.size === allIds.length && (
              <p className="mt-6 rounded-2xl border border-orange/40 bg-orange/10 p-4 text-base">
                Standart projelerle <strong>{sim.grade}</strong> notuna ulaşılıyor. <strong>A</strong> için tesise özel ayrıntılı enerji etüdü
                önerilir: proses bazlı ölçüm, ek verimlilik projeleri ve yenilenebilir enerji seçenekleri.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Investment & payback */}
      <section data-demo="invest" className="glass rounded-[2rem] p-6 sm:p-10">
        <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Yatırım ve geri ödeme</p>
        <h2 className="mt-1 text-4xl font-bold">Kendini ne zaman öder?</h2>
        <p className="mt-2 mb-8 max-w-2xl text-lg text-cream/65">Yol haritasında seçili projeler için tahmini yatırım, geri ödeme süresi ve 5 yıllık nakit akışı.</p>
        <InvestmentPanel steps={[...subsetSteps.values()]} />
      </section>

      {/* Carbon price */}
      <section data-demo="carbon" className="glass rounded-[2rem] p-6 sm:p-10">
        <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">İhracat ve karbon</p>
        <h2 className="mt-1 text-4xl font-bold">AB&apos;ye satarken karbonun bedeli</h2>
        <p className="mt-2 mb-8 max-w-2xl text-lg text-cream/65">
          AB Sınırda Karbon Düzenlemesi (SKDM / CBAM) ve alıcı talepleri: ihracat payınıza göre karbon yükünüz ve projelerin bunu ne kadar azalttığı.
        </p>
        <CarbonPanel r={r} savedTCo2={sim.savedTCo2} />
      </section>

      {/* Actions */}
      <section className="no-print flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-2xl bg-cream px-6 py-4 font-display text-lg font-bold text-navy transition hover:-translate-y-0.5"
        >
          <Download className="h-5 w-5" /> Raporu PDF olarak indir
        </button>
        <button
          type="button"
          onClick={share}
          className="inline-flex items-center gap-2 rounded-2xl bg-accent px-6 py-4 font-display text-lg font-bold text-navy shadow-[0_10px_40px_-10px_#2fb36b] transition hover:-translate-y-0.5"
        >
          <Share2 className="h-5 w-5" /> Bankayla paylaş
        </button>
        <Link
          href="/degerlendir"
          className="inline-flex items-center gap-2 rounded-2xl border border-cream/25 px-6 py-4 font-display text-lg font-semibold transition hover:border-cream/60"
        >
          <RotateCcw className="h-5 w-5" /> Yeni değerlendirme
        </Link>
        <AnimatePresence>
          {shared && (
            <motion.p
              role="status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 rounded-full bg-accent/15 px-4 py-2 text-base text-accent"
            >
              <Check className="h-4 w-4" /> Rapor bağlantısı kopyalandı.
              <Link href="/banka" className="inline-flex items-center gap-1 font-bold underline-offset-4 hover:underline">
                Bankanın ekranını gör <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.p>
          )}
        </AnimatePresence>
      </section>

      {/* Methodology */}
      <Reveal>
        <section className="rounded-[2rem] border border-cream/10 p-6 text-base text-cream/70 sm:p-8">
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold text-cream">
            <Info className="h-6 w-6 text-accent" /> Not nasıl hesaplandı?
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            <Method>
              Toplam enerji = elektrik + doğalgaz × {nf(FACTORS.naturalGasLhvKwhPerSm3, 2)} kWh/Sm³ (alt ısıl değer).
            </Method>
            <Method>ÖET = toplam enerji / yıllık üretim. Not, ÖET&apos;in sektör medyanına oranından verilir (A ≤ 0,75 … G &gt; 1,50).</Method>
            <Method>
              Karbon: doğalgaz için IPCC varsayılan faktörü {nf(FACTORS.naturalGasKgCo2PerTj)} kg CO₂/TJ; şebeke elektriği için{" "}
              {nf(FACTORS.gridKgCo2PerKwh, 2)} kg CO₂/kWh (yer tutucu).
            </Method>
            <Method>
              Kazanç hesabında enerji fiyatları: elektrik {nf(PRICES.electricityTlPerKwh, 2)} TL/kWh, doğalgaz {nf(PRICES.naturalGasTlPerSm3, 2)}{" "}
              TL/Sm³ (varsayım).
            </Method>
            <Method>Projeler sırayla uygulanır; her tasarruf, bir önceki adımdan kalan tüketim üzerinden hesaplanır.</Method>
            <Method>Sektör dağılımları, eşikler ve tasarruf oranları örnek değerlerdir; VAT etüt verisiyle güncellenecektir.</Method>
          </ul>
        </section>
      </Reveal>
    </div>
  );
}

function Kpi({
  Icon,
  label,
  value,
  unit,
  color,
  delay,
  extra,
}: {
  Icon: typeof Zap;
  label: string;
  value: number | null;
  unit: string;
  color: string;
  delay: number;
  extra?: React.ReactNode;
}) {
  return (
    <Reveal delay={delay}>
      <div className="glass group h-full rounded-3xl p-6 transition hover:-translate-y-1">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${color}22` }}>
            <Icon className="h-6 w-6" style={{ color }} />
          </span>
          <span className="text-base text-cream/65">{label}</span>
        </div>
        <div className="mt-4 font-display text-3xl font-bold">{value === null ? extra : <CountUp value={value} />}</div>
        <p className="mt-1 text-sm text-cream/50">{unit}</p>
      </div>
    </Reveal>
  );
}

function SubCard({
  Icon,
  title,
  grade,
  value,
  median,
  unit,
  digits = 0,
  delay,
}: {
  Icon: typeof Zap;
  title: string;
  grade: Grade;
  value: number;
  median: number;
  unit: string;
  digits?: number;
  delay: number;
}) {
  const max = Math.max(value, median) * 1.15;
  return (
    <Reveal delay={delay}>
      <div className="glass h-full rounded-3xl p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 text-lg font-bold">
            <Icon className="h-5 w-5 text-cream/60" /> {title}
          </div>
          <GradeBadge grade={grade} />
        </div>
        <p className="mt-4 font-display text-3xl font-bold">
          <CountUp value={value} digits={digits} />
        </p>
        <p className="text-sm text-cream/50">{unit}</p>
        <div className="mt-4 space-y-2 text-sm">
          <Bar label="Siz" value={value} max={max} color={GRADE_COLORS[grade]} digits={digits} />
          <Bar label="Medyan" value={median} max={max} color="color-mix(in srgb, var(--color-cream) 35%, transparent)" digits={digits} />
        </div>
      </div>
    </Reveal>
  );
}

function Bar({ label, value, max, color, digits }: { label: string; value: number; max: number; color: string; digits: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 shrink-0 text-cream/60">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-cream/10">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${(value / max) * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </div>
      <span className="w-16 shrink-0 text-right text-cream/60 tabular-nums">{nf(value, digits)}</span>
    </div>
  );
}

function SectorBar({ value, p10, median, p90, unit }: { value: number; p10: number; median: number; p90: number; unit: string }) {
  const lo = Math.min(p10, value) * 0.9;
  const hi = Math.max(p90, value) * 1.05;
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const markers = [
    { v: p10, label: "En iyi %10" },
    { v: median, label: "Medyan" },
    { v: p90, label: "En kötü %10" },
  ];
  return (
    <div className="pt-24 pb-16">
      <div className="relative h-6 rounded-full energy-gradient shadow-[0_0_40px_-10px_rgba(253,174,97,.6)]">
        {markers.map((m) => (
          <div key={m.label} className="absolute top-0 h-6" style={{ left: `${x(m.v)}%` }}>
            <div className="h-10 w-0.5 -translate-x-1/2 bg-cream/70" />
            <div className="absolute top-11 -translate-x-1/2 text-center text-sm whitespace-nowrap text-cream/70 sm:text-base">
              {m.label}
              <br />
              <strong className="text-cream">{nf(m.v)}</strong>
            </div>
          </div>
        ))}
        <motion.div
          className="absolute bottom-full mb-3"
          initial={{ left: "0%", opacity: 0 }}
          whileInView={{ left: `${x(value)}%`, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        >
          <div className="-translate-x-1/2 text-center">
            <div className="rounded-xl bg-cream px-4 py-2 font-display text-lg font-bold whitespace-nowrap text-navy shadow-xl">
              Siz: {nf(value)} kWh/{unit}
            </div>
            <div className="mx-auto h-0 w-0 border-x-[10px] border-t-[10px] border-x-transparent border-t-cream" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function GradeLadder({ current, target }: { current: Grade; target: Grade }) {
  const ci = GRADES.indexOf(current);
  const ti = GRADES.indexOf(target);
  return (
    <div className="mt-6 flex gap-1.5" aria-hidden>
      {GRADES.map((g, i) => {
        const inPath = i >= ti && i <= ci;
        return (
          <div key={g} className="flex-1">
            <motion.div
              className="h-3 rounded-full"
              animate={{ opacity: inPath ? 1 : 0.18, scaleY: g === target ? 1.6 : 1 }}
              style={{ background: GRADE_COLORS[g] }}
            />
            <p className={`mt-1 text-center text-xs font-bold ${g === target ? "text-cream" : "text-cream/40"}`}>{g}</p>
          </div>
        );
      })}
    </div>
  );
}

function Pill({ Icon, children }: { Icon: typeof Zap; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-cream/[0.07] px-3 py-1 text-cream/80">
      <Icon className="h-3.5 w-3.5" /> {children}
    </span>
  );
}

function PracticeItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-2 ${ok ? "text-cream" : "text-cream/45"}`}>
      <span className={`flex h-5 w-5 items-center justify-center rounded-full ${ok ? "bg-accent" : "bg-cream/10"}`}>
        {ok && <Check className="h-3 w-3 text-navy" strokeWidth={3} />}
      </span>
      {label}
    </li>
  );
}

function Method({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <Check className="mt-1 h-4 w-4 shrink-0 text-accent" /> <span>{children}</span>
    </li>
  );
}

/** Little firework of particles around the target grade when it improves. */
function Burst({ color }: { color: string }) {
  const n = 14;
  return (
    <span className="pointer-events-none absolute top-1/2 left-1/2 z-10" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const dist = 70 + (i % 3) * 18;
        return (
          <motion.span
            key={i}
            className="absolute h-2.5 w-2.5 rounded-full"
            style={{ background: i % 2 ? color : "#fee08b", marginLeft: -5, marginTop: -5 }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * dist, y: Math.sin(a) * dist, scale: 0, opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
        );
      })}
    </span>
  );
}
