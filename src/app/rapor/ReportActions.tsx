"use client";

import Link from "next/link";
import { useState } from "react";

export function ReportActions() {
  const [shared, setShared] = useState(false);

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard may be blocked (e.g. non-HTTPS); the demo message is still shown.
    }
    setShared(true);
  }

  return (
    <div className="no-print">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl bg-cream px-6 py-3 font-display text-lg font-bold text-navy hover:brightness-95"
        >
          ⬇ Raporu PDF olarak indir
        </button>
        <button
          type="button"
          onClick={share}
          className="rounded-xl bg-accent px-6 py-3 font-display text-lg font-bold text-navy hover:brightness-110"
        >
          🏦 Bankayla paylaş
        </button>
        <Link
          href="/degerlendir"
          className="rounded-xl border border-cream/30 px-6 py-3 font-display text-lg font-semibold hover:border-cream/60"
        >
          Yeni değerlendirme
        </Link>
      </div>
      {shared && (
        <p role="status" className="mt-3 text-base text-accent">
          Rapor bağlantısı panoya kopyalandı. (Demo: gerçek banka paylaşımı Aşama 3&apos;te eklenecek.)
        </p>
      )}
    </div>
  );
}
