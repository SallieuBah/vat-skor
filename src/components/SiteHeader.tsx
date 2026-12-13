"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/", label: "Ana sayfa", short: "Ana sayfa" },
  { href: "/degerlendir", label: "Tesisini notla", short: "Notla" },
  { href: "/banka", label: "Banka", short: "Banka" },
  { href: "/is-modeli", label: "İş modeli", short: "Model" },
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
        scrolled ? "border-b border-cream/10 bg-navy/80 shadow-xl shadow-black/20 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-8">
        <Link href="/" className="flex items-center" aria-label="VAT Skor ana sayfa">
          <BrandMark />
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-2">
        <nav className="flex items-center gap-0.5 rounded-full border border-cream/10 bg-cream/5 p-1 text-[13px] sm:gap-1 backdrop-blur sm:text-base">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative rounded-full px-2 py-1.5 whitespace-nowrap transition-colors sm:px-4 ${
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
                <span className="relative font-semibold">
                  <span className="sm:hidden">{l.short}</span>
                  <span className="hidden sm:inline">{l.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
