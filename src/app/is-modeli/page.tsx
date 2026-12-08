import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Factory, Landmark, RefreshCw, Wrench, Crown, ShieldCheck } from "lucide-react";
import { GrowBar, Reveal } from "@/components/motion";
import { Flywheel } from "./Flywheel";

export const metadata: Metadata = { title: "İş modeli — VAT Skor" };

const channels = [
  { n: 1, who: "Fabrika öder", what: "Enerji performans notu ve yıllık yenileme ücreti.", Icon: Factory, color: "#4f8fdc" },
  { n: 2, who: "Banka öder", what: "Yeşil kredi dosyası başına değerlendirme ya da kurumsal abonelik.", Icon: Landmark, color: "#a6d96a" },
  {
    n: 3,
    who: "Projeler satılır",
    what: "Yol haritasındaki her proje VAT'ın mevcut hizmetlerinden biri. Not, doğrudan mevcut ciroyu büyütür.",
    Icon: Wrench,
    color: "#2fb36b",
    strongest: true,
  },
  { n: 4, who: "İzleme yenilenir", what: "Notunu korumak isteyen tesis her yıl geri gelir.", Icon: RefreshCw, color: "#f28c28" },
];

const pilot = [
  {
    days: "0–30. gün",
    title: "Veri ve kalibrasyon",
    items: ["Geçmiş VAT etütlerinden anonim sektör verisinin derlenmesi", "Üç pilot sektör için benchmark ve eşiklerin güncellenmesi", "Pilot tesislerin belirlenmesi"],
  },
  {
    days: "31–60. gün",
    title: "Pilot notlama",
    items: ["Pilot tesislerin notlanması ve raporların teslimi", "Notların etüt sonuçlarıyla karşılaştırılması", "Bir banka ile yeşil kredi değerlendirme görüşmesi"],
  },
  {
    days: "61–90. gün",
    title: "Satışa hazırlık",
    items: ["Yol haritasından proje tekliflerinin çıkarılması", "Geri bildirimle metodolojinin iyileştirilmesi", "Fiyatlandırma ve yaygınlaştırma kararı"],
  },
];

export default function IsModeliPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-24 px-5 py-10 sm:px-8 lg:py-14">
      <Reveal>
        <header>
          <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">İş modeli</p>
          <h1 className="mt-2 max-w-4xl text-4xl leading-tight font-bold sm:text-6xl">
            Not tek başına bir ürün. <span className="text-gradient">Asıl değer</span> açtığı kapılarda.
          </h1>
          <p className="mt-5 max-w-3xl text-xl text-cream/70">Dört gelir kanalı birbirini besler.</p>
        </header>
      </Reveal>

      <section data-demo="channels">
        <Reveal>
          <h2 className="mb-8 text-3xl font-bold sm:text-4xl">Dört gelir kanalı</h2>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-2">
          {channels.map((c, i) => (
            <Reveal key={c.n} delay={i * 0.1}>
              <div
                className={`group relative h-full overflow-hidden rounded-3xl p-8 transition duration-300 hover:-translate-y-2 ${
                  c.strongest ? "bg-gradient-to-br from-accent/30 to-accent/5 ring-2 ring-accent" : "glass"
                }`}
              >
                <span className="pointer-events-none absolute -right-4 -bottom-10 font-display text-[10rem] leading-none font-bold text-white/[0.04]">
                  {c.n}
                </span>
                {c.strongest && (
                  <span className="absolute top-6 right-6 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-bold text-navy">
                    <Crown className="h-4 w-4" /> En güçlü kanal
                  </span>
                )}
                <span
                  className="flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
                  style={{ background: `${c.color}22`, boxShadow: `0 0 40px -10px ${c.color}` }}
                >
                  <c.Icon className="h-8 w-8" style={{ color: c.color }} />
                </span>
                <h3 className="mt-6 text-3xl font-bold">{c.who}</h3>
                <p className="mt-3 max-w-md text-xl text-cream/80">{c.what}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section data-demo="flywheel" className="glass grid items-center gap-12 overflow-hidden rounded-[2rem] p-8 sm:p-12 lg:grid-cols-2">
        <Reveal>
          <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Rekabet avantajı</p>
          <h2 className="mt-2 text-4xl font-bold">Veri çarkı</h2>
          <p className="mt-5 text-xl leading-relaxed text-cream/80">
            Daha çok tesis → daha zengin veri → daha doğru kıyaslama → banka ve alıcılardan daha çok güven → daha çok tesis.
          </p>
          <div className="mt-8 flex gap-4 rounded-2xl border-l-4 border-orange bg-orange/10 p-5">
            <ShieldCheck className="h-8 w-8 shrink-0 text-orange" />
            <p className="text-xl font-semibold">Rakip yazılımı kopyalayabilir, ama VAT&apos;ın yıllardır biriken etüt verisini kopyalayamaz.</p>
          </div>
        </Reveal>
        <Flywheel />
      </section>

      <section data-demo="pilot">
        <Reveal>
          <h2 className="mb-10 text-3xl font-bold sm:text-4xl">90 günlük pilot planı</h2>
        </Reveal>
        <div className="relative">
          <div className="absolute top-6 right-0 left-0 hidden h-1 overflow-hidden rounded-full bg-cream/10 md:block">
            <GrowBar className="bg-gradient-to-r from-orange via-accent to-grade-a" />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {pilot.map((p, i) => (
              <Reveal key={p.days} delay={0.2 + i * 0.25}>
                <div className="relative">
                  <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-orange font-display text-xl font-bold text-navy shadow-[0_0_30px_-5px_#f28c28] ring-8 ring-navy">
                    {i + 1}
                  </span>
                  <div className="glass mt-6 h-[calc(100%-4.5rem)] rounded-3xl p-7">
                    <span className="text-lg font-semibold text-orange">{p.days}</span>
                    <h3 className="mt-2 text-2xl font-bold">{p.title}</h3>
                    <ul className="mt-4 space-y-3 text-lg text-cream/85">
                      {p.items.map((it) => (
                        <li key={it} className="flex gap-3">
                          <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Reveal>
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-grade-a via-accent to-[#1f7f9a] bg-[length:200%_200%] p-10 text-center shadow-[0_30px_80px_-30px_#2fb36b] animate-gradient sm:p-16">
          <p className="relative font-display text-3xl leading-snug font-bold text-white sm:text-5xl">
            Binaların kimliği var.
            <br />
            Artık fabrikaların da notu olacak.
            <br />
            <span className="text-navy">Ve bu notu VAT verecek.</span>
          </p>
          <Link
            href="/degerlendir"
            className="relative mt-8 inline-flex items-center gap-3 rounded-2xl bg-navy px-9 py-4 font-display text-xl font-bold text-cream shadow-xl transition hover:-translate-y-0.5"
          >
            Tesisini notla <ArrowRight className="h-6 w-6" />
          </Link>
        </section>
      </Reveal>
    </div>
  );
}
