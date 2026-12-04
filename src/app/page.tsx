import Link from "next/link";
import { EnergyLabel } from "@/components/EnergyLabel";

const questions = [
  {
    who: "Fabrika",
    icon: "🏭",
    q: "Rakiplerime göre ne kadar verimliyim? Nereden başlamalıyım?",
  },
  {
    who: "Banka",
    icon: "🏦",
    q: "Verdiğim yeşil kredi gerçekten tasarruf ettirecek mi?",
  },
  {
    who: "İhracat alıcısı",
    icon: "🌍",
    q: "Tedarikçimin enerji ve karbon performansı nerede?",
  },
];

const steps = [
  { n: "1", t: "Veriyi gir", d: "Sektör, üretim, elektrik ve doğalgaz tüketimi." },
  { n: "2", t: "Notunu gör", d: "Sektördeki benzerlerle kıyaslı A–G notu." },
  { n: "3", t: "A'ya ilerle", d: "Not etkisi ve kazancıyla proje yol haritası." },
];

export default function Home() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
        <div>
          <p className="mb-4 font-display text-lg font-medium uppercase tracking-widest text-accent">
            Sanayi tesisleri için enerji performans notu
          </p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Binaların kimliği var.
            <br />
            Artık fabrikaların da <span className="text-accent">notu</span> olacak.
          </h1>
          <p className="mt-6 text-2xl text-cream/80">Ve bu notu VAT verecek.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/degerlendir"
              className="rounded-xl bg-accent px-8 py-4 font-display text-xl font-bold text-navy shadow-lg shadow-accent/20 transition hover:brightness-110"
            >
              Tesisini notla →
            </Link>
            <Link
              href="/is-modeli"
              className="rounded-xl border border-cream/30 px-8 py-4 font-display text-xl font-semibold hover:border-cream/60"
            >
              İş modeli
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-navy-2 p-6 shadow-2xl ring-1 ring-white/10 sm:p-8">
          <div className="mb-4 flex items-baseline justify-between">
            <span className="font-display text-xl font-bold">Enerji Performans Notu</span>
            <span className="text-sm text-cream/60">VAT Skor</span>
          </div>
          <EnergyLabel className="w-full" />
          <div className="mt-4 flex justify-between text-sm text-cream/60">
            <span>Daha verimli</span>
            <span>Daha az verimli</span>
          </div>
        </div>
      </section>

      <section className="bg-navy-2 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">Sorun: Üç taraf, cevapsız üç soru</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {questions.map((x) => (
              <div key={x.who} className="rounded-2xl bg-navy p-8 ring-1 ring-white/10">
                <div className="text-4xl" aria-hidden>
                  {x.icon}
                </div>
                <h3 className="mt-4 text-2xl font-bold text-orange">{x.who}</h3>
                <p className="mt-3 text-xl leading-relaxed text-cream/90">“{x.q}”</p>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-3xl text-xl text-cream/80">
            Türkiye&apos;de binaların Enerji Kimlik Belgesi var, fabrikaların yok. VAT Skor bu boşluğu tek bir harfle
            doldurur: arkasında sektörel kıyaslama olan, açıklanabilir bir enerji notu.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold sm:text-4xl">Nasıl çalışır?</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="flex gap-5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent font-display text-2xl font-bold text-navy">
                {s.n}
              </span>
              <div>
                <h3 className="text-2xl font-bold">{s.t}</h3>
                <p className="mt-1 text-lg text-cream/75">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
