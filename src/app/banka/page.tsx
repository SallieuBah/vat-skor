import type { Metadata } from "next";
import { Reveal } from "@/components/motion";
import { BankView } from "./BankView";

export const metadata: Metadata = { title: "Banka paneli — VAT Skor" };

export default function BankaPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 sm:px-8 lg:py-14">
      <Reveal>
        <header>
          <p className="font-display text-lg font-semibold tracking-widest text-accent uppercase">Banka paneli</p>
          <h1 className="mt-2 max-w-4xl text-4xl leading-tight font-bold sm:text-6xl">
            Yeşil kredi başvuruları, <span className="text-gradient">tek bakışta.</span>
          </h1>
          <p className="mt-5 max-w-3xl text-xl text-cream/70">
            Banka, her başvuruda tesisin bugünkü notunu, projeyle ulaşacağı notu, kredi ihtiyacını ve karbon azaltımını aynı ölçüyle görür.
          </p>
        </header>
      </Reveal>
      <BankView />
    </div>
  );
}
