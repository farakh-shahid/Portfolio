"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@final/lib/gsap";
import { DEFAULT_CORNERS, DEFAULT_GLASS, DEFAULT_PALETTE, DEFAULT_SURFACE, palettes, type CornerStyle, type GlassLevel, type SurfaceId } from "@final/lib/palettes";
import { CORNERS_KEY, FAVS_KEY, GLASS_KEY, PALETTE_KEY, SURFACE_KEY, THEME_KEY, resolveScheme, type ThemeMode } from "@final/lib/theme";

/**
 * One source of truth for appearance (mode), palette, surface style, glass strength, corners and shortlisted palettes.
 * The nav toggle, the Theme studio and the palette dock all read and write through here.
 */
export type ThemeState = { mode: ThemeMode; palette: string; surface: SurfaceId; glass: GlassLevel; corners: CornerStyle; favs: string[] };

const SERVER: ThemeState = { mode: "system", palette: DEFAULT_PALETTE, surface: DEFAULT_SURFACE, glass: DEFAULT_GLASS, corners: DEFAULT_CORNERS, favs: [] };
let state: ThemeState = SERVER;
let hydrated = false;
const listeners = new Set<() => void>();

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage unavailable */ }
};

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const d = document.documentElement.dataset;
  let favs: string[] = [];
  try { favs = JSON.parse(read(FAVS_KEY) || "[]").filter((id: string) => palettes.some((p) => p.id === id)); } catch { favs = []; }
  state = {
    mode: (d.themeMode as ThemeMode) || "system",
    palette: d.palette || DEFAULT_PALETTE,
    surface: (d.surface as SurfaceId) || DEFAULT_SURFACE,
    glass: (d.glass as GlassLevel) || DEFAULT_GLASS,
    corners: (d.corners as CornerStyle) || DEFAULT_CORNERS,
    favs,
  };
}

const emit = () => listeners.forEach((l) => l());
const set = (patch: Partial<ThemeState>) => { state = { ...state, ...patch }; emit(); };

type VTDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
type Reveal = { x: number; y: number } | "fade";

/** Runs a DOM change with a smooth transition: circular reveal from a point, or a cross-fade. */
function transition(change: () => void, how: Reveal = "fade") {
  const html = document.documentElement;
  const doc = document as VTDoc;
  if (doc.startViewTransition && !prefersReducedMotion()) {
    const vt = doc.startViewTransition(change);
    vt.ready
      .then(() => {
        if (how === "fade") {
          html.animate({ opacity: [0, 1] }, { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
        } else {
          const r = Math.hypot(Math.max(how.x, innerWidth - how.x), Math.max(how.y, innerHeight - how.y));
          html.animate(
            { clipPath: [`circle(0px at ${how.x}px ${how.y}px)`, `circle(${r}px at ${how.x}px ${how.y}px)`] },
            { duration: 750, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" },
          );
        }
      })
      .catch(() => {});
    return;
  }
  html.classList.add("theme-fade");
  change();
  window.setTimeout(() => html.classList.remove("theme-fade"), 500);
}

export const themeActions = {
  setMode(mode: ThemeMode, origin?: { x: number; y: number }) {
    hydrate();
    const html = document.documentElement;
    const next = resolveScheme(mode);
    write(THEME_KEY, mode);
    html.dataset.themeMode = mode;
    set({ mode });
    if (html.dataset.scheme !== next) transition(() => { html.dataset.scheme = next; }, origin ?? "fade");
  },
  /** Re-resolve "system" when the OS preference changes. */
  syncSystem() {
    hydrate();
    if (state.mode !== "system") return;
    const html = document.documentElement;
    const next = resolveScheme("system");
    if (html.dataset.scheme !== next) transition(() => { html.dataset.scheme = next; });
  },
  setPalette(id: string) {
    hydrate();
    if (!palettes.some((p) => p.id === id) || id === state.palette) return;
    write(PALETTE_KEY, id);
    set({ palette: id });
    transition(() => { document.documentElement.dataset.palette = id; });
  },
  /** Step through the full list, or through the shortlist when `inFavs` and it has 2+ entries. */
  cycle(dir: 1 | -1, inFavs = false) {
    hydrate();
    const list = inFavs && state.favs.length > 1 ? state.favs : palettes.map((p) => p.id);
    const i = list.indexOf(state.palette);
    const next = list[(i + dir + list.length) % list.length] ?? list[0];
    themeActions.setPalette(next);
  },
  setSurface(surface: SurfaceId) {
    hydrate();
    if (surface === state.surface) return;
    write(SURFACE_KEY, surface);
    set({ surface });
    transition(() => { document.documentElement.dataset.surface = surface; });
  },
  /** Glass strength changes live while dragging, so no page transition — just the CSS easing. */
  setGlass(glass: GlassLevel) {
    hydrate();
    if (glass === state.glass) return;
    write(GLASS_KEY, glass);
    set({ glass });
    document.documentElement.dataset.glass = glass;
  },
  setCorners(corners: CornerStyle) {
    hydrate();
    if (corners === state.corners) return;
    write(CORNERS_KEY, corners);
    set({ corners });
    transition(() => { document.documentElement.dataset.corners = corners; });
  },
  toggleFav(id: string) {
    hydrate();
    const favs = state.favs.includes(id) ? state.favs.filter((f) => f !== id) : [...state.favs, id];
    write(FAVS_KEY, JSON.stringify(favs));
    set({ favs });
  },
  reset() {
    hydrate();
    [PALETTE_KEY, SURFACE_KEY, THEME_KEY, GLASS_KEY, CORNERS_KEY].forEach((k) => write(k, null));
    const html = document.documentElement;
    set({ palette: DEFAULT_PALETTE, surface: DEFAULT_SURFACE, glass: DEFAULT_GLASS, corners: DEFAULT_CORNERS, mode: "system" });
    html.dataset.themeMode = "system";
    transition(() => {
      html.dataset.palette = DEFAULT_PALETTE;
      html.dataset.surface = DEFAULT_SURFACE;
      html.dataset.glass = DEFAULT_GLASS;
      html.dataset.corners = DEFAULT_CORNERS;
      html.dataset.scheme = resolveScheme("system");
    });
  },
};

const subscribe = (l: () => void) => {
  hydrate();
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useTheme(): ThemeState {
  return useSyncExternalStore(subscribe, () => { hydrate(); return state; }, () => SERVER);
}
