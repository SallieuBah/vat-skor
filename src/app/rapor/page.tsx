import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FACTORS, PRICES, type Grade } from "@/config/benchmarks";
import { DemoNotice } from "@/components/DemoNotice";
import { EnergyLabel, GradeBadge } from "@/components/EnergyLabel";
import { SectorPosition } from "@/components/SectorPosition";
import { fmt, fmtPct, fmtTl } from "@/lib/format";
import { fromSearchParams } from "@/lib/reportParams";
import { scoreFacility, type ScoreResult } from "@/lib/scoring";
import { ReportActions } from "./ReportActions";

export const metadata: Metadata = { title: "Enerji performans raporu — VAT Skor" };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default function RaporPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<p className="px-6 py-24 text-center text-2xl text-cream/70">Rapor hazırlanıyor…</p>}>
      <ReportLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ReportLoader({ searchParams }: { searchParams: SP }) {
  const input = fromSearchParams(await searchParams);
  let result: ScoreResult | null = null;
  try {
    result = input ? scoreFacility(input) : null;
  } catch {
    result = null;
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-4xl font-bold">Rapor bulunamadı</h1>
        <p className="mt-4 text-xl text-cream/75">Rapor oluşturmak için önce tesis verilerini girin.</p>
        <Link
          href="/degerlendir"
          className="mt-8 inline-block rounded-xl bg-accent px-8 py-4 font-display text-xl font-bold text-navy"
        >
          Tesisini notla →
        </Link>
      </div>
    );
  }

  return <Report r={result} />;
}

function Report({ r }: { r: ScoreResult }) {
  const unit = `kWh/${r.sector.unit}`;
  const above = r.percentVsMedian >= 0;
  const final = r.roadmap.at(-1);
  const totals = r.roadmap.reduce(
    (a, s) => ({
      kwh: a.kwh + s.electricitySavedKwh,
      sm3: a.sm3 + s.gasSavedSm3,
      tl: a.tl + s.savedTl,
      co2: a.co2 + s.savedTCo2,
    }),
    { kwh: 0, sm3: 0, tl: 0, co2: 0 },
  );

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-lg text-cream/60">Enerji Performans Raporu · {r.sector.name}</p>
          <h1 className="text-4xl font-bold sm:text-5xl">Tesisinizin notu</h1>
        </div>
        <DemoNotice />
      </div>

      {/* Overall grade */}
      <section className="grid items-center gap-10 rounded-2xl bg-navy-2 p-8 ring-1 ring-white/10 md:grid-cols-[auto_1fr_1fr]">
        <GradeBadge grade={r.grade} size="xl" />
        <div>
          <p className="text-xl text-cream/70">Özgül enerji tüketimi (ÖET)</p>
          <p className="font-display text-5xl font-bold">
            {fmt(r.sec)} <span className="text-2xl text-cream/70">{unit}</span>
          </p>
          <p className="mt-4 text-2xl leading-snug">
            Sektör medyanının{" "}
            <strong className={above ? "text-orange" : "text-accent"}>
              {fmtPct(r.percentVsMedian)} {above ? "üzerinde" : "altında"}
            </strong>{" "}
            tüketim.
          </p>
          {r.ratio !== r.rawRatio && (
            <p className="mt-2 text-base text-cream/60">
              İyi uygulama bonusu: oran {fmt(r.rawRatio, 2)} → {fmt(r.ratio, 2)}
            </p>
          )}
        </div>
        <EnergyLabel highlight={r.grade} className="w-full max-w-sm justify-self-center" />
      </section>

      {/* Sector position */}
      <section className="rounded-2xl bg-navy-2 p-8 ring-1 ring-white/10">
        <h2 className="text-2xl font-bold">Sektördeki konumunuz</h2>
        <SectorPosition
          value={r.sec}
          p10={r.sector.total.p10}
          median={r.sector.total.median}
          p90={r.sector.total.p90}
          unit={unit}
        />
      </section>

      {/* Sub-scores */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Alt skorlar</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SubCard
            title="Elektrik"
            grade={r.subScores.electricity.grade}
            main={`${fmt(r.subScores.electricity.value)} kWh/${r.sector.unit}`}
            sub={`Sektör medyanı: ${fmt(r.subScores.electricity.median)}`}
          />
          <SubCard
            title="Isıl enerji"
            grade={r.subScores.thermal.grade}
            main={`${fmt(r.subScores.thermal.value)} kWh/${r.sector.unit}`}
            sub={`Sektör medyanı: ${fmt(r.subScores.thermal.median)}`}
          />
          <SubCard
            title="Karbon yoğunluğu"
            grade={r.subScores.carbon.grade}
            main={`${fmt(r.subScores.carbon.value, 3)} tCO₂/${r.sector.unit}`}
            sub={`Toplam: ${fmt(r.totalTCo2)} tCO₂/yıl`}
          />
          <SubCard
            title="Uygulamalar"
            grade={r.subScores.practices.grade}
            main={`${r.subScores.practices.count} / ${r.subScores.practices.max} iyi uygulama`}
            sub="Atık ısı geri kazanımı, enerji izleme"
          />
        </div>
      </section>

      {/* Roadmap */}
      <section className="rounded-2xl bg-navy-2 p-6 ring-1 ring-white/10 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-3xl font-bold">A&apos;ya giden yol</h2>
          {final && (
            <span className="flex items-center gap-2 text-xl">
              <GradeBadge grade={r.grade} size="sm" /> → <GradeBadge grade={final.gradeAfter} size="sm" />
            </span>
          )}
        </div>
        <p className="mt-2 text-lg text-cream/70">
          Projeler sırayla uygulandığında notunuz adım adım iyileşir. Her proje VAT Enerji hizmetidir.
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-lg">
            <thead className="border-b border-white/15 text-base text-cream/60">
              <tr>
                <th className="py-3 pr-4 font-medium">Önerilen proje</th>
                <th className="py-3 pr-4 text-right font-medium">Enerji tasarrufu</th>
                <th className="py-3 pr-4 text-right font-medium">Tahmini yıllık kazanç</th>
                <th className="py-3 pr-4 text-right font-medium">CO₂ azaltımı</th>
                <th className="py-3 text-center font-medium">Not etkisi</th>
              </tr>
            </thead>
            <tbody>
              {r.roadmap.map((s, i) => {
                const prev = i === 0 ? r.grade : r.roadmap[i - 1].gradeAfter;
                return (
                  <tr key={s.project.id} className="border-b border-white/10 align-top">
                    <td className="py-4 pr-4">
                      <p className="font-semibold">{s.project.title}</p>
                      <p className="text-base text-cream/60">{s.project.description}</p>
                    </td>
                    <td className="py-4 pr-4 text-right whitespace-nowrap">
                      {s.electricitySavedKwh > 0 && <div>{fmt(s.electricitySavedKwh)} kWh</div>}
                      {s.gasSavedSm3 > 0 && <div>{fmt(s.gasSavedSm3)} Sm³</div>}
                    </td>
                    <td className="py-4 pr-4 text-right font-semibold whitespace-nowrap text-accent">{fmtTl(s.savedTl)}</td>
                    <td className="py-4 pr-4 text-right whitespace-nowrap">{fmt(s.savedTCo2)} t</td>
                    <td className="py-4">
                      <div className="flex items-center justify-center gap-2">
                        {prev !== s.gradeAfter ? (
                          <>
                            <GradeBadge grade={prev} size="sm" /> → <GradeBadge grade={s.gradeAfter} size="sm" />
                          </>
                        ) : (
                          <span className="text-base text-cream/60">oran {fmt(s.ratioAfter, 2)}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="font-display text-xl font-bold">
                <td className="py-4 pr-4">Toplam</td>
                <td className="py-4 pr-4 text-right text-base font-normal whitespace-nowrap">
                  {totals.kwh > 0 && <div>{fmt(totals.kwh)} kWh</div>}
                  {totals.sm3 > 0 && <div>{fmt(totals.sm3)} Sm³</div>}
                </td>
                <td className="py-4 pr-4 text-right whitespace-nowrap text-accent">{fmtTl(totals.tl)}</td>
                <td className="py-4 pr-4 text-right whitespace-nowrap">{fmt(totals.co2)} t</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        {!r.reachesA && (
          <p className="mt-6 rounded-xl border border-orange/40 bg-orange/10 px-5 py-4 text-lg">
            Bu standart projelerle tesisiniz <strong>{final?.gradeAfter ?? r.grade}</strong> notuna ulaşıyor.
            A notu için tesise özel <strong>ayrıntılı enerji etüdü</strong> önerilir: proses bazlı ölçüm, ek
            verimlilik projeleri ve yenilenebilir enerji seçenekleri.
          </p>
        )}
      </section>

      <ReportActions />

      {/* Methodology */}
      <section className="rounded-2xl border border-white/10 p-6 text-base text-cream/70 sm:p-8">
        <h2 className="mb-3 text-xl font-bold text-cream">Not nasıl hesaplandı?</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Toplam enerji = elektrik + doğalgaz × {fmt(FACTORS.naturalGasLhvKwhPerSm3, 2)} kWh/Sm³ (alt ısıl değer).
          </li>
          <li>ÖET = toplam enerji / yıllık üretim. Not, ÖET&apos;in sektör medyanına oranından verilir (A ≤ 0,75 … G &gt; 1,50).</li>
          <li>
            Karbon: doğalgaz için IPCC varsayılan faktörü {fmt(FACTORS.naturalGasKgCo2PerTj)} kg CO₂/TJ, şebeke elektriği
            için {fmt(FACTORS.gridKgCo2PerKwh, 2)} kg CO₂/kWh (yer tutucu).
          </li>
          <li>
            Kazanç hesabında enerji fiyatları: elektrik {fmt(PRICES.electricityTlPerKwh, 2)} TL/kWh, doğalgaz{" "}
            {fmt(PRICES.naturalGasTlPerSm3, 2)} TL/Sm³ (varsayım).
          </li>
          <li>Sektör dağılımları, eşikler ve tasarruf oranları örnek değerlerdir; VAT etüt verisiyle güncellenecektir.</li>
        </ul>
      </section>
    </div>
  );
}

function SubCard({ title, grade, main, sub }: { title: string; grade: Grade; main: string; sub: string }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-navy-2 p-6 ring-1 ring-white/10">
      <GradeBadge grade={grade} />
      <div>
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-1 text-lg">{main}</p>
        <p className="text-sm text-cream/60">{sub}</p>
      </div>
    </div>
  );
}
