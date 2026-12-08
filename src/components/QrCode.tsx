"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

/**
 * QR code for `value` (or the current page when `value` starts with "/").
 * Rendered as inline SVG so it stays sharp on a projector.
 */
export function QrCode({
  value,
  className = "",
  dark = "#0c1a26",
  light = "#ffffff",
  label = "QR kodu",
}: {
  value: string;
  className?: string;
  dark?: string;
  light?: string;
  label?: string;
}) {
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    const full = value.startsWith("/") ? window.location.origin + value : value;
    let alive = true;
    QRCode.toString(full, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark, light } })
      .then((s) => alive && setSvg(s))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [value, dark, light]);

  return (
    <div
      role="img"
      aria-label={label}
      className={`aspect-square [&>svg]:h-full [&>svg]:w-full ${svg ? "" : "animate-pulse rounded-lg bg-black/10"} ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
