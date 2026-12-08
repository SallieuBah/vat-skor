import Link from "next/link";
import { PhoneTry } from "./home/PhoneTry";
import { ArrowRight, Building2, Check, Factory, Globe2, Landmark, Route, Gauge, ClipboardList, X } from "lucide-react";
import { EnergyLabel } from "@/components/EnergyLabel";
import { EnergyFlow } from "@/components/EnergyFlow";
import { TiltCard } from "@/components/TiltCard";
import { Reveal } from "@/components/motion";
import { HeroTitle, FloatingChips } from "./home/HeroParts";
import { TryItSlider } from "./home/TryItSlider";

const questions = [
  { who: "Fabrika", Icon: Factory, q: "Rakiplerime göre ne kadar verimliyim? Nereden başlamalıyım?", color: "#2fb36b" },
  { who: "Banka", Icon: Landmark, q: "Verdiğim yeşil kredi gerçekten tasarruf ettirecek mi?", color: "#4f8fdc" },
  { who: "İhracat alıcısı", Icon: Globe2, q: "Tedarikçimin enerji ve karbon performansı nerede?", color: "#f28c28" },
];

const steps = [
  { Icon: ClipboardList, t: "Veriyi gir", d: "Sektör, üretim, elektrik ve doğalgaz. Bir dakika sürer." },
  { Icon: Gauge, t: "Notunu gör", d: "Sektördeki benzerlerle kıyaslı A–G notu ve alt skorlar." },
  { Icon: Route, t: "A'ya ilerle", d: "Not etkisi ve yıllık kazancıyla kişiye özel proje yol haritası." },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <div className="relative overflow-hidden">
      <EnergyFlow className="opacity-70" />
      <section data-demo="hero" className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-16 lg:pb-28">
        <div>
          <Reveal>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-sm font-semibold tracking-wide text-accent">
              <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_#2fb36b]" />
              Sanayi tesisleri için enerji performans notu
            </p>
          </Reveal>
          <HeroTitle />
          <Reveal delay={0.9}>
            <p className="mt-7 max-w-xl text-xl leading-relaxed text-cream/75 sm:text-2xl">
              Tesisinizi sektördeki benzerleriyle kıyaslayın, <strong className="text-cream">A&apos;dan G&apos;ye</strong> notunuzu
              görün ve <strong className="text-cream">A&apos;ya giden yolu</strong> keşfedin.
            </p>
          </Reveal>
          <Reveal delay={1.05}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/degerlendir"
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-accent px-8 py-4 font-display text-xl font-bold text-navy shadow-[0_10px_40px_-10px_#2fb36b] transition hover:-translate-y-0.5 hover:shadow-[0_16px_50px_-10px_#2fb36b]"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Tesisini notla</span>
                <ArrowRight className="relative h-6 w-6 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="#dene" className="rounded-2xl border border-cream/25 px-7 py-4 font-display text-lg font-semibold transition hover:border-cream/60 hover:bg-cream/5">
                Önce dene
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.2} className="relative">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-accent/25 via-transparent to-brand-blue/30 blur-3xl" />
          <TiltCard>
          <div className="glass relative rounded-[2rem] p-7 sm:p-9">
            <div className="mb-5 flex items-baseline justify-between">
              <span className="font-display text-xl font-bold">Enerji Performans Notu</span>
              <span className="text-sm font-semibold text-accent">VAT Skor</span>
            </div>
            <EnergyLabel cycle className="text-[15px] sm:text-[18px]" />
            <div className="mt-5 flex justify-between text-sm text-cream/55">
              <span>Daha verimli</span>
              <span>Daha az verimli</span>
            </div>
            <FloatingChips />
          </div>
          </TiltCard>
        </Reveal>
      </section>
      </div>

      {/* PROBLEM */}
      <section data-demo="problem" className="relative py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <p className="font-display text-lg font-semibold tracking-widest text-orange uppercase">Sorun</p>
            <h2 className="mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">Üç taraf, cevapsız üç soru</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {questions.map((x, i) => (
              <Reveal key={x.who} delay={i * 0.12}>
                <div className="glass group h-full rounded-3xl p-8 transition duration-300 hover:-translate-y-2 hover:border-cream/20">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                    style={{ background: `${x.color}22`, boxShadow: `0 0 40px -10px ${x.color}` }}
                  >
                    <x.Icon className="h-8 w-8" style={{ color: x.color }} />
                  </div>
                  <h3 className="mt-6 text-2xl font-bold" style={{ color: x.color }}>
                    {x.who}
                  </h3>
                  <p className="mt-3 text-xl leading-relaxed text-cream/90">“{x.q}”</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Gap visual */}
          <Reveal delay={0.1}>
            <div className="glass mt-10 grid items-center gap-6 rounded-3xl p-8 md:grid-cols-3">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20">
                  <Building2 className="h-6 w-6 text-accent" />
                </span>
                <div>
                  <p className="text-lg font-semibold">Binalar</p>
                  <p className="flex items-center gap-1 text-cream/70">
                    <Check className="h-4 w-4 text-accent" /> Enerji Kimlik Belgesi var
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-grade-g/20">
                  <Factory className="h-6 w-6 text-grade-g" />
                </span>
                <div>
                  <p className="text-lg font-semibold">Fabrikalar</p>
                  <p className="flex items-center gap-1 text-cream/70">
                    <X className="h-4 w-4 text-grade-g" /> Kıyaslanabilir bir not yok
                  </p>
                </div>
              </div>
              <p className="font-display text-2xl font-bold md:text-right">
                VAT Skor bu boşluğu <span className="text-gradient">tek bir harfle</span> doldurur.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TRY IT */}
      <section id="dene" className="scroll-mt-24 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Kendin dene</p>
            <h2 className="mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">Not nasıl verilir? Kaydır ve gör.</h2>
            <p className="mt-4 max-w-3xl text-xl text-cream/70">
              Kara kutu yok. Not, tesisin birim ürün başına enerji tüketiminin (ÖET) sektör medyanına oranından gelir.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <TryItSlider />
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Nasıl çalışır?</p>
            <h2 className="mt-2 text-4xl font-bold sm:text-5xl">Üç adımda A&apos;ya giden yol</h2>
          </Reveal>
          <div className="relative mt-14 grid gap-10 md:grid-cols-3">
            <div className="absolute top-10 right-[16%] left-[16%] hidden h-0.5 bg-gradient-to-r from-accent via-grade-c to-accent opacity-40 md:block" />
            {steps.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.15}>
                <div className="relative text-center">
                  <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                    <span className="absolute inset-0 animate-pulse-ring rounded-full bg-accent/40" style={{ animationDelay: `${i * 0.8}s` }} />
                    <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-accent to-grade-a shadow-[0_0_40px_-8px_#2fb36b]">
                      <s.Icon className="h-9 w-9 text-white" />
                    </span>
                  </div>
                  <p className="mt-5 font-display text-sm font-bold tracking-widest text-accent">ADIM {i + 1}</p>
                  <h3 className="mt-1 text-2xl font-bold">{s.t}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-lg text-cream/70">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TRY ON PHONE */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <PhoneTry />
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-16 sm:px-8">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-grade-a via-accent to-[#1f7f9a] bg-[length:200%_200%] p-10 text-center shadow-[0_30px_80px_-30px_#2fb36b] animate-gradient sm:p-16">
            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-cream/10 blur-2xl" />
            <h2 className="relative text-3xl leading-tight font-bold text-white sm:text-5xl">
              Binaların kimliği var.
              <br />
              Artık fabrikaların da notu olacak.
            </h2>
            <p className="relative mt-4 font-display text-2xl font-semibold text-white/90">Ve bu notu VAT verecek.</p>
            <Link
              href="/degerlendir"
              className="relative mt-8 inline-flex items-center gap-3 rounded-2xl bg-navy px-9 py-4 font-display text-xl font-bold text-cream shadow-xl transition hover:-translate-y-0.5"
            >
              Tesisini şimdi notla <ArrowRight className="h-6 w-6" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
