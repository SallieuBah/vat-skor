"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Presentation as PresentationIcon, Timer, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SAMPLE_FACILITIES } from "@/config/benchmarks";
import { buildRoadmap, type FacilityInput } from "@/lib/scoring";
import { toSearchParams } from "@/lib/reportParams";
import { emitDemo, type DemoAction } from "@/lib/demoBus";
import { QrCode } from "@/components/QrCode";

/* ── The script ──────────────────────────────────────────────────────── */

const SAMPLE: FacilityInput = { sector: "seramik", ...SAMPLE_FACILITIES.seramik };
const REPORT_URL = `/rapor?${toSearchParams(SAMPLE)}`;
const ROADMAP_IDS = buildRoadmap(SAMPLE).map((s) => s.project.id);
const TALK_MS = 10 * 60 * 1000;

/** One timed command, `at` ms after the step starts. */
type Cue = { at: number; action: DemoAction };

interface Step {
  /** Page the step happens on; the controller navigates there if needed. */
  url: string;
  /** data-demo anchor to scroll to and highlight. */
  focus?: string;
  title: string;
  text: string;
  cues?: Cue[];
  /** Full-screen closing slide instead of a page. */
  finale?: boolean;
}

const STEPS: Step[] = [
  {
    url: "/",
    focus: "hero",
    title: "Binaların kimliği var. Fabrikaların yok.",
    text: "VAT Skor, sanayi tesislerine A'dan G'ye enerji performans notu verir.",
  },
  {
    url: "/",
    focus: "problem",
    title: "Üç taraf, tek soru",
    text: "Fabrika, banka ve ihracat alıcısı aynı şeyi soruyor: bu tesis ne kadar verimli?",
  },
  {
    url: "/",
    focus: "tryit",
    title: "Not tek bir orandan gelir",
    text: "Tüketim sektör medyanına yaklaştıkça not iyileşir. Açıklanabilir, kara kutu yok.",
    cues: [{ at: 900, action: { type: "slider", from: 150, to: 72 } }],
  },
  {
    url: "/degerlendir",
    focus: "form",
    title: "Dört veri yeterli",
    text: "Sektör, üretim, elektrik ve doğalgaz. Örnek bir seramik tesisiyle dolduruyoruz.",
    cues: [{ at: 900, action: { type: "fill-sample", sector: "seramik" } }],
  },
  {
    url: "/degerlendir",
    focus: "form",
    title: "Saniyeler içinde analiz",
    text: "Tesis, sektördeki benzerleriyle kıyaslanıyor.",
    cues: [{ at: 600, action: { type: "submit" } }],
  },
  {
    url: REPORT_URL,
    focus: "grade",
    title: "Sonuç: tek harf",
    text: "Genel not, sektöre göre konum, karbon ve alt skorlar tek ekranda.",
  },
  {
    url: REPORT_URL,
    focus: "factory",
    title: "Enerji nereye gidiyor?",
    text: "Turuncu işaretler kayıp noktaları. Her biri bir VAT Enerji hizmetine karşılık geliyor.",
    cues: [
      { at: 300, action: { type: "roadmap-reset" } },
      { at: 1400, action: { type: "factory-zone", zone: "heat" } },
      { at: 4200, action: { type: "factory-zone", zone: "air" } },
      { at: 7000, action: { type: "factory-zone", zone: "motors" } },
    ],
  },
  {
    url: REPORT_URL,
    focus: "roadmap",
    title: "A'ya giden yol",
    text: "Projeleri tek tek ekledikçe not yükseliyor, kazanç ve karbon azaltımı büyüyor.",
    cues: [
      { at: 200, action: { type: "roadmap-reset" } },
      ...ROADMAP_IDS.map((id, i) => ({ at: 1200 + i * 1100, action: { type: "roadmap-add", id } as DemoAction })),
    ],
  },
  {
    url: REPORT_URL,
    focus: "factory",
    title: "Fabrika dönüşüyor",
    text: "Tüm projeler devrede: kayıp noktaları yeşile döndü.",
    cues: [
      { at: 200, action: { type: "roadmap-all" } },
      { at: 900, action: { type: "factory-zone", zone: "heat" } },
    ],
  },
  {
    url: REPORT_URL,
    focus: "invest",
    title: "Kendini ne zaman öder?",
    text: "Tahmini yatırım, geri ödeme süresi ve 5 yıllık nakit akışı. Fabrika patronunun ilk sorusu.",
  },
  {
    url: REPORT_URL,
    focus: "carbon",
    title: "İhracatçı için karbonun bedeli",
    text: "AB'ye ihracat payına göre karbon yükü ve projelerin bunu ne kadar azalttığı.",
    cues: [{ at: 1200, action: { type: "carbon-share", share: 70 } }],
  },
  {
    url: REPORT_URL,
    title: "Tesis Enerji Performans Belgesi",
    text: "Bankaya ve alıcıya gösterilebilecek tek sayfa. QR ile rapor doğrulanır.",
    cues: [{ at: 400, action: { type: "cert-open" } }],
  },
  {
    url: "/banka",
    focus: "bank",
    title: "Bankanın ekranı",
    text: "Her başvuru aynı ölçüyle: bugünkü not, hedef not, kredi ihtiyacı ve karbon azaltımı.",
    cues: [{ at: 2500, action: { type: "bank-filter", filter: "eligible" } }],
  },
  {
    url: "/is-modeli",
    focus: "channels",
    title: "Dört gelir kanalı",
    text: "Fabrika, banka, proje satışı ve yıllık izleme. En güçlüsü: yol haritasındaki projeler.",
  },
  {
    url: "/is-modeli",
    focus: "flywheel",
    title: "Kopyalanamayan avantaj: veri",
    text: "Daha çok tesis, daha doğru kıyaslama, daha çok güven. Yazılım kopyalanır, VAT'ın etüt verisi kopyalanamaz.",
  },
  {
    url: "/is-modeli",
    focus: "pilot",
    title: "90 günlük pilot",
    text: "Gerçek etüt verisiyle kıyaslama, ilk tesisler ve ilk banka görüşmesi.",
  },
  {
    url: "/is-modeli",
    finale: true,
    title: "Ve bu notu VAT verecek.",
    text: "Telefonunuzla okutun, kendiniz deneyin.",
  },
];

/* ── State (kept outside React so it survives page changes and reloads) ── */

type State = { active: boolean; index: number; start: number };
const KEY = "vat-skor-sunum";
const OFF: State = { active: false, index: 0, start: 0 };
let state: State = OFF;
const subs = new Set<() => void>();

if (typeof window !== "undefined") {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as State | null;
    if (saved?.active) state = saved;
  } catch {
    // ignore broken storage
  }
}

function setState(next: State) {
  state = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage can be blocked; the mode still works for this page
  }
  subs.forEach((f) => f());
}

export function startPresentation() {
  setState({ active: true, index: 0, start: Date.now() });
}
const go = (d: number) => setState({ ...state, index: Math.min(Math.max(state.index + d, 0), STEPS.length - 1) });
const stop = () => setState(OFF);

function usePresentation() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
    () => OFF,
  );
}

/* ── Controller ──────────────────────────────────────────────────────── */

const samePage = (url: string) => {
  const u = new URL(url, window.location.origin);
  return u.pathname === window.location.pathname && (u.search === "" || u.search === window.location.search);
};

export function Presentation() {
  const { active, index, start } = usePresentation();
  const router = useRouter();
  const step = STEPS[index];

  // Start from ?sunum in the address, or with the P key.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("sunum") && !state.active) startPresentation();
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (!state.active) {
        if (e.key === "p" || e.key === "P") startPresentation();
        return;
      }
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        go(1);
      } else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Escape") stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Run the current step: navigate, highlight, play cues.
  useEffect(() => {
    if (!active) return;
    const timers: number[] = [];
    let focused: Element | null = null;
    let cancelled = false;

    if (!step.cues?.some((c) => c.action.type === "cert-open")) emitDemo({ type: "cert-close" });
    if (!samePage(step.url)) router.push(step.url);

    const begin = Date.now();
    const run = () => {
      if (cancelled) return;
      const ready = samePage(step.url) && (!step.focus || document.querySelector(`[data-demo="${step.focus}"]`));
      if (!ready) {
        if (Date.now() - begin < 6000) timers.push(window.setTimeout(run, 120));
        return;
      }
      if (step.focus) {
        focused = document.querySelector(`[data-demo="${step.focus}"]`);
        focused?.setAttribute("data-demo-focus", "");
        focused?.scrollIntoView({ behavior: "smooth", block: step.focus === "hero" ? "start" : "center" });
      } else if (step.finale) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      for (const c of step.cues ?? []) timers.push(window.setTimeout(() => emitDemo(c.action), c.at));
    };
    // Give a freshly navigated page a moment to mount its listeners.
    timers.push(window.setTimeout(run, samePage(step.url) ? 50 : 400));

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      focused?.removeAttribute("data-demo-focus");
    };
  }, [active, index, step, router]);

  return (
    <AnimatePresence>
      {active && (
        <>
          {step.finale && <Finale key="finale" />}
          <motion.div
            key="bar"
            initial={{ y: 140, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 140, opacity: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 22 }}
            className="no-print fixed inset-x-0 bottom-0 z-[70] flex justify-center px-3 pb-3 sm:px-6 sm:pb-5"
          >
            <div className="glass w-full max-w-5xl rounded-3xl border border-cream/15 px-4 py-3 shadow-[0_20px_60px_-20px_rgba(0,0,0,.6)] sm:px-6 sm:py-4">
              <div className="flex items-center gap-3 sm:gap-5">
                <button onClick={() => go(-1)} disabled={index === 0} aria-label="Önceki adım" className="rounded-full p-2 transition hover:bg-cream/10 disabled:opacity-30">
                  <ChevronLeft className="h-7 w-7" />
                </button>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="min-w-0 flex-1"
                  >
                    <p className="font-display text-xl leading-tight font-bold sm:text-2xl">{step.title}</p>
                    <p className="mt-0.5 hidden text-base text-cream/70 sm:block sm:text-lg">{step.text}</p>
                  </motion.div>
                </AnimatePresence>

                <Clock start={start} />

                <button onClick={() => go(1)} disabled={index === STEPS.length - 1} aria-label="Sonraki adım" className="rounded-full bg-accent p-2 text-navy transition hover:brightness-110 disabled:opacity-30">
                  <ChevronRight className="h-7 w-7" />
                </button>
                <button onClick={stop} aria-label="Sunumdan çık" className="rounded-full p-2 text-cream/60 transition hover:bg-cream/10 hover:text-cream">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3 flex gap-1.5">
                {STEPS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setState({ ...state, index: i })}
                    aria-label={`Adım ${i + 1}`}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${i < index ? "bg-accent/60" : i === index ? "bg-accent" : "bg-cream/15"}`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Clock({ start }: { start: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const ms = Math.max(0, now - start);
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const tone = ms > TALK_MS ? "text-grade-g" : ms > TALK_MS * 0.8 ? "text-orange" : "text-cream/70";
  return (
    <span className={`hidden items-center gap-1.5 font-display text-lg font-bold tabular-nums sm:inline-flex ${tone}`} title="Geçen süre (hedef 10 dakika)">
      <Timer className="h-5 w-5" />
      {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </span>
  );
}

function Finale() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="no-print fixed inset-0 z-[65] flex items-center justify-center overflow-y-auto bg-navy/95 p-6 pb-40 backdrop-blur-xl"
    >
      <div className="grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.7fr_1fr]">
        <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="lg:whitespace-nowrap">
          <p className="text-3xl leading-tight font-bold text-cream/75 lg:text-[clamp(1.8rem,2.9vw,2.8rem)]">Binaların kimliği var.</p>
          <p className="mt-2 text-3xl leading-tight font-bold text-cream/75 lg:text-[clamp(1.8rem,2.9vw,2.8rem)]">Artık fabrikaların da notu olacak.</p>
          <p className="mt-6 font-display text-4xl leading-tight font-bold lg:text-[clamp(2.4rem,3.9vw,3.9rem)]">
            Ve bu notu <span className="text-gradient">VAT</span> verecek.
          </p>
        </motion.div>
        <motion.div
          initial={{ scale: 0.8, rotate: -6, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ delay: 0.45, type: "spring", stiffness: 90, damping: 14 }}
          className="mx-auto w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-[0_0_80px_-10px_rgba(47,179,107,.6)]"
        >
          <QrCode value="/" label="VAT Skor sitesinin QR kodu" />
          <p className="mt-3 font-display text-xl font-bold text-[#0c1a26]">Telefonunuzla deneyin</p>
          <p className="text-sm text-[#0c1a26]/60">Kamerayı açın, kodu okutun</p>
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Small footer button that starts the presentation. */
export function PresentationButton() {
  return (
    <button
      onClick={startPresentation}
      className="inline-flex items-center gap-2 rounded-full border border-cream/15 px-4 py-2 font-semibold text-cream/70 transition hover:bg-cream/10 hover:text-cream"
      title="Sunum modu (P tuşu)"
    >
      <PresentationIcon className="h-4 w-4" /> Sunum modu
    </button>
  );
}
