"use client";

import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { THEME_KEY as KEY } from "@/lib/theme";

type Theme = "dark" | "light";

function read(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function setTheme(t: Theme) {
  if (t === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    // storage may be unavailable (private mode)
  }
  listeners.forEach((fn) => fn());
}

function stored(): Theme {
  try {
    return localStorage.getItem(KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

/**
 * Keeps <html data-theme> in line with the saved choice. Needed because if React
 * has to re-render the document (e.g. a host injects markup into <head>),
 * the attribute set by the inline script is dropped.
 */
export function ThemeSync() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const want = stored();
      if (read() !== want) {
        if (want === "light") root.dataset.theme = "light";
        else delete root.dataset.theme;
        listeners.forEach((fn) => fn());
      }
    };
    apply();
    const obs = new MutationObserver(apply);
    obs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);
  return null;
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={next === "light" ? "Açık temaya geç" : "Koyu temaya geç"}
      title={next === "light" ? "Açık tema" : "Koyu tema"}
      className="relative flex h-9 w-9 shrink-0 sm:h-11 sm:w-11 items-center justify-center overflow-hidden rounded-full border border-cream/10 bg-cream/5 backdrop-blur transition hover:bg-cream/10"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 20, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -20, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {theme === "dark" ? <Moon className="h-5 w-5 text-brand-blue" /> : <Sun className="h-5 w-5 text-orange" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
