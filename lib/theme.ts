import { DEFAULT_CORNERS, DEFAULT_GLASS, DEFAULT_PALETTE, DEFAULT_SURFACE, cornerStyles, glassLevels, palettes, surfaces } from "@/lib/palettes";

export type ThemeMode = "light" | "dark" | "system";
export const THEME_KEY = "mf-theme";
export const PALETTE_KEY = "mf-palette";
export const SURFACE_KEY = "mf-surface-v2";
export const FAVS_KEY = "mf-favs";
export const GLASS_KEY = "mf-glass";
export const CORNERS_KEY = "mf-corners-v2";

const ids = JSON.stringify(palettes.map((p) => p.id));
const sids = JSON.stringify(surfaces.map((s) => s.id));
const gids = JSON.stringify(glassLevels.map((g) => g.id));
const cids = JSON.stringify(cornerStyles.map((c) => c.id));

/**
 * Runs in <head> before first paint: applies the saved scheme, palette, surface, glass strength and corners (or the defaults)
 * so the page never flashes the wrong theme. Kept as a string because it is inlined into the document.
 */
export const themeInitScript = `(function(){var g=function(k){try{return localStorage.getItem(k)}catch(e){return null}};var m=g("${THEME_KEY}")||"system";var p=g("${PALETTE_KEY}");var s=g("${SURFACE_KEY}");if(${ids}.indexOf(p)<0)p="${DEFAULT_PALETTE}";if(${sids}.indexOf(s)<0)s="${DEFAULT_SURFACE}";var gl=g("${GLASS_KEY}");if(${gids}.indexOf(gl)<0)gl="${DEFAULT_GLASS}";var co=g("${CORNERS_KEY}");if(${cids}.indexOf(co)<0)co="${DEFAULT_CORNERS}";var d=m==="dark"||(m!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.scheme=d?"dark":"light";r.dataset.themeMode=m;r.dataset.palette=p;r.dataset.surface=s;r.dataset.glass=gl;r.dataset.corners=co;if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){r.dataset.intro="pending";r.dataset.navIntro="1";}})();`;

export function resolveScheme(mode: ThemeMode): "light" | "dark" {
  if (mode !== "system") return mode;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
