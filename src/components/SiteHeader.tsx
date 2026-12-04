import Link from "next/link";

const links = [
  { href: "/degerlendir", label: "Tesisini notla" },
  { href: "/is-modeli", label: "İş modeli" },
];

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-10 border-b border-white/10 bg-navy/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-grade-a font-display text-xl font-bold text-white">
            A
          </span>
          <span className="hidden font-display text-2xl font-bold sm:inline">
            VAT <span className="text-accent">Skor</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-sm sm:gap-6 sm:text-lg">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-md px-1 py-1 whitespace-nowrap text-cream/80 hover:text-cream sm:px-2">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
