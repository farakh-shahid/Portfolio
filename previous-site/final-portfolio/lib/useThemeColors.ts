"use client";

import { useEffect, useRef } from "react";

export type ThemeColors = { accent: string; accent2: string; warm: string; ink: string; muted: string; dim: string; bg: string; panel: string; danger: string; light: boolean };

/** Portfolio tokens live on `.final-root`. `html` still carries the editorial site's colours. */
function themeRoot(): Element {
  return document.querySelector(".final-root") ?? document.documentElement;
}

function read(): ThemeColors {
  const cs = getComputedStyle(themeRoot());
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    accent: v("--accent"),
    accent2: v("--accent-2"),
    warm: v("--warm"),
    ink: v("--ink"),
    muted: v("--muted"),
    dim: v("--dim"),
    bg: v("--bg"),
    panel: v("--panel"),
    danger: v("--danger") || "#ef4444",
    light: document.documentElement.dataset.scheme === "light",
  };
}

/**
 * Live theme tokens for canvas visuals. Returns a ref that is refreshed whenever the colour
 * scheme or palette changes, so a render loop can read `ref.current` every frame.
 */
export function useThemeColors() {
  const ref = useRef<ThemeColors | null>(null);
  useEffect(() => {
    ref.current = read();
    const mo = new MutationObserver(() => {
      // tokens settle after the attribute flips
      requestAnimationFrame(() => (ref.current = read()));
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-palette"] });
    return () => mo.disconnect();
  }, []);
  return ref;
}

/** Hex/rgb colour with alpha, for canvas strokes. */
export function alpha(color: string, a: number) {
  const c = color.trim();
  if (c.startsWith("#")) {
    const h = c.length === 4 ? c.slice(1).split("").map((x) => x + x).join("") : c.slice(1, 7);
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b] = m[1].split(",").map((s) => parseFloat(s));
    return `rgba(${r},${g},${b},${a})`;
  }
  return c;
}
