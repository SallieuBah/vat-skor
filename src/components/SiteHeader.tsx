"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { VatLogo } from "./VatLogo";

const links = [
  { href: "/", label: "Ana sayfa" },
  { href: "/degerlendir", label: "Tesisini notla" },
  { href: "/is-modeli", label: "İş modeli" },
];

export function SiteHeader() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/degerlendir" && path.startsWith("/rapor")));

  return (
    <header
      className={`no-print sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? "border-b border-white/10 bg-navy/80 shadow-xl shadow-black/20 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label="VAT Skor ana sayfa">
          <VatLogo className="transition-transform group-hover:scale-[1.03]" />
          <span className="hidden h-8 w-px bg-white/20 sm:block" />
          <span className="hidden font-display text-2xl font-bold sm:block">
            <span className="text-gradient">Skor</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm backdrop-blur sm:text-base">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative rounded-full px-3 py-1.5 whitespace-nowrap transition-colors sm:px-4 ${
                  active ? "text-navy" : "text-cream/75 hover:text-cream"
                } ${l.href === "/" ? "hidden md:block" : ""}`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative font-semibold">{l.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
