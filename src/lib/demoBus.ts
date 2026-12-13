"use client";

import { useEffect, useEffectEvent } from "react";
import type { SectorId } from "@/config/benchmarks";

/** Commands the presentation mode sends to the page components it drives. */
export type DemoAction =
  | { type: "fill-sample"; sector: SectorId }
  | { type: "submit" }
  | { type: "slider"; from: number; to: number }
  | { type: "roadmap-reset" }
  | { type: "roadmap-add"; id: string }
  | { type: "roadmap-all" }
  | { type: "factory-zone"; zone: string }
  | { type: "cert-open" }
  | { type: "cert-close" }
  | { type: "carbon-share"; share: number }
  | { type: "bank-filter"; filter: "all" | "eligible" | "review" };

const EVENT = "vat-demo";

export function emitDemo(action: DemoAction) {
  window.dispatchEvent(new CustomEvent<DemoAction>(EVENT, { detail: action }));
}

/** Subscribe a component to presentation-mode commands. */
export function useDemoAction(handler: (a: DemoAction) => void) {
  const onAction = useEffectEvent(handler);
  useEffect(() => {
    const fn = (e: Event) => onAction((e as CustomEvent<DemoAction>).detail);
    window.addEventListener(EVENT, fn);
    return () => window.removeEventListener(EVENT, fn);
  }, []);
}
