import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "İş modeli — VAT Skor" };

const channels = [
  {
    n: "1",
    who: "Fabrika öder",
    what: "Enerji performans notu ve yıllık yenileme ücreti.",
    icon: "🏭",
  },
  {
    n: "2",
    who: "Banka öder",
    what: "Yeşil kredi dosyası başına değerlendirme ya da kurumsal abonelik.",
    icon: "🏦",
  },
  {
    n: "3",
    who: "Projeler satılır",
    what: "Yol haritasındaki her proje VAT'ın mevcut hizmetlerinden biri. Mevcut ciroyu büyütür.",
    icon: "🛠️",
    strongest: true,
  },
  {
    n: "4",
    who: "İzleme yenilenir",
    what: "Notunu korumak isteyen tesis her yıl geri gelir.",
    icon: "🔁",
  },
];

const flywheel = ["Daha çok tesis", "Daha zengin veri", "Daha doğru kıyaslama", "Banka ve alıcılardan daha çok güven"];

const pilot = [
  {
    days: "0–30. gün",
    title: "Veri ve kalibrasyon",
    items: [
      "Geçmiş VAT etütlerinden anonim sektör verisinin derlenmesi",
      "Üç pilot sektör için benchmark ve eşiklerin güncellenmesi",
      "Pilot tesislerin belirlenmesi",
    ],
  },
  {
    days: "31–60. gün",
    title: "Pilot notlama",
    items: [
      "Pilot tesislerin notlanması ve raporların teslimi",
      "Notların etüt sonuçlarıyla karşılaştırılması",
      "Bir banka ile yeşil kredi değerlendirme görüşmesi",
    ],
  },
  {
    days: "61–90. gün",
    title: "Satışa hazırlık",
    items: [
      "Yol haritasından proje tekliflerinin çıkarılması",
      "Geri bildirimle metodolojinin iyileştirilmesi",
      "Fiyatlandırma ve yaygınlaştırma kararı",
    ],
  },
];

function Flywheel() {
  const cx = 250;
  const cy = 250;
  const R = 165;
  const pts = flywheel.map((_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / flywheel.length;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  });

  return (
    <svg viewBox="0 0 500 500" className="mx-auto w-full max-w-md" role="img" aria-label="Veri çarkı">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="#2fb36b" />
        </marker>
      </defs>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#2fb36b" strokeOpacity="0.25" strokeWidth="2" />
      {pts.map((p, i) => {
        const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / flywheel.length + 0.42;
        const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / flywheel.length - 0.42;
        const s = { x: cx + R * Math.cos(a0), y: cy + R * Math.sin(a0) };
        const e = { x: cx + R * Math.cos(a1), y: cy + R * Math.sin(a1) };
        return (
          <path
            key={`arc-${i}`}
            d={`M${s.x},${s.y} A${R},${R} 0 0 1 ${e.x},${e.y}`}
            fill="none"
            stroke="#2fb36b"
            strokeWidth="4"
            markerEnd="url(#arrow)"
          />
        );
      })}
      <text x={cx} y={cy - 8} textAnchor="middle" fill="#f3f0e8" fontSize="26" fontWeight="700" fontFamily="var(--font-space-grotesk)">
        VAT etüt
      </text>
      <text x={cx} y={cy + 24} textAnchor="middle" fill="#f3f0e8" fontSize="26" fontWeight="700" fontFamily="var(--font-space-grotesk)">
        verisi
      </text>
      {pts.map((p, i) => (
        <foreignObject key={i} x={p.x - 80} y={p.y - 34} width="160" height="68">
          <div className="flex h-full items-center justify-center rounded-xl bg-accent px-2 text-center text-[15px] leading-tight font-bold text-navy">
            {flywheel[i]}
          </div>
        </foreignObject>
      ))}
    </svg>
  );
}

export default function IsModeliPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-6 py-12">
      <header>
        <h1 className="text-4xl font-bold sm:text-5xl">İş modeli</h1>
        <p className="mt-3 max-w-3xl text-xl text-cream/75">
          Not tek başına bir ürün; asıl değer, notun açtığı kapılarda. Dört gelir kanalı birbirini besler.
        </p>
      </header>

      <section>
        <h2 className="mb-6 text-3xl font-bold">Dört gelir kanalı</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {channels.map((c) => (
            <div
              key={c.n}
              className={`relative rounded-2xl p-7 ring-1 ${
                c.strongest ? "bg-accent/15 ring-accent" : "bg-navy-2 ring-white/10"
              }`}
            >
              {c.strongest && (
                <span className="absolute top-5 right-5 rounded-full bg-accent px-3 py-1 text-sm font-bold text-navy">
                  En güçlü kanal
                </span>
              )}
              <div className="text-4xl" aria-hidden>
                {c.icon}
              </div>
              <h3 className="mt-3 text-2xl font-bold">
                <span className="text-cream/50">{c.n}.</span> {c.who}
              </h3>
              <p className="mt-2 text-xl text-cream/85">{c.what}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-10 rounded-2xl bg-navy-2 p-8 ring-1 ring-white/10 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold">Rekabet avantajı: veri çarkı</h2>
          <p className="mt-4 text-xl leading-relaxed text-cream/85">
            Daha çok tesis → daha zengin veri → daha doğru kıyaslama → banka ve alıcılardan daha çok güven → daha çok
            tesis.
          </p>
          <p className="mt-6 border-l-4 border-orange pl-4 text-xl font-semibold">
            Rakip yazılımı kopyalayabilir, ama VAT&apos;ın yıllardır biriken etüt verisini kopyalayamaz.
          </p>
        </div>
        <Flywheel />
      </section>

      <section>
        <h2 className="mb-6 text-3xl font-bold">90 günlük pilot planı</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {pilot.map((p, i) => (
            <div key={p.days} className="rounded-2xl bg-navy-2 p-7 ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange font-display text-lg font-bold text-navy">
                  {i + 1}
                </span>
                <span className="text-lg font-semibold text-orange">{p.days}</span>
              </div>
              <h3 className="mt-4 text-2xl font-bold">{p.title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-lg text-cream/85">
                {p.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-accent p-10 text-center text-navy">
        <p className="font-display text-3xl leading-snug font-bold sm:text-4xl">
          Binaların kimliği var. Artık fabrikaların da notu olacak. Ve bu notu VAT verecek.
        </p>
        <Link href="/degerlendir" className="mt-6 inline-block rounded-xl bg-navy px-8 py-4 font-display text-xl font-bold text-cream">
          Tesisini notla →
        </Link>
      </section>
    </div>
  );
}
