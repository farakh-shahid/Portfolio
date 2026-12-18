"use client";

import { ChevronLeft, ChevronRight, Layers, Monitor, Moon, Palette as PaletteIcon, RotateCcw, Star, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { DEFAULT_PALETTE, cornerStyles, glassLevels, palettes, surfaces, type GlassLevel, type Palette, type SchemeColors } from "@/lib/palettes";
import type { ThemeMode } from "@/lib/theme";
import { themeActions, useTheme } from "@/lib/themeStore";
import { studio, useStudioOpen } from "@/lib/studioStore";

const MODES: { mode: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { mode: "light", label: "Light", Icon: Sun },
  { mode: "system", label: "System", Icon: Monitor },
  { mode: "dark", label: "Dark", Icon: Moon },
];
const SCOPE_KEY = "mf-cycle-scope";
const AUTO_KEY = "mf-auto-cycle";
const AUTO_MS = 15 * 1000;

/** A miniature of the page drawn in one palette + scheme, so cards compare real compositions. */
function Mini({ c, dark }: { c: SchemeColors; dark: boolean }) {
  return (
    <div className="relative h-full overflow-hidden" style={{ background: c.bg }} aria-hidden="true">
      <div className="absolute -left-4 -top-6 h-16 w-16 rounded-full blur-xl" style={{ background: c.orbs[0], opacity: dark ? 0.7 : 0.9 }} />
      <div className="absolute -right-4 top-4 h-12 w-12 rounded-full blur-xl" style={{ background: c.orbs[1], opacity: dark ? 0.6 : 0.9 }} />
      <div className="relative flex h-full flex-col gap-1.5 p-2.5">
        <div className="h-1.5 w-10 rounded-full" style={{ background: c.ink }} />
        <div className="h-1 w-14 rounded-full" style={{ background: c.muted, opacity: 0.8 }} />
        <div className="mt-auto rounded-md p-1.5" style={{ background: c.panel, boxShadow: dark ? "none" : "0 4px 10px -6px rgba(0,0,0,.25)", border: `1px solid ${dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.06)"}` }}>
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent }} />
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent2 }} />
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.warm }} />
          </div>
          <div className="mt-1.5 h-2 w-9 rounded-full" style={{ background: c.accent }} />
        </div>
      </div>
    </div>
  );
}

export function Swatch({ p, size = 14 }: { p: Palette; size?: number }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size * 1.6, height: size }} aria-hidden="true">
      {[p.dark.accent, p.dark.accent2, p.dark.warm].map((col, i) => (
        <span key={i} className="absolute top-0 rounded-full ring-2 ring-bg" style={{ background: col, width: size, height: size, left: i * size * 0.3 }} />
      ))}
    </span>
  );
}

/**
 * Theme studio: a live palette lab on top of the existing design.
 * - Opened from the palette button in the top bar (see ThemeStudioButton).
 * - Panel: appearance, 8 surface styles (with a glass-strength slider), corner style, 14 palettes with dark/light previews, shortlist, reset.
 */
export default function ThemeStudio() {
  const { mode, palette, surface, glass, corners, favs } = useTheme();
  const glassy = surface === "glass" || surface === "gradient" || surface === "frosted";
  const open = useStudioOpen();
  const setOpen = (v: boolean) => studio.set(v);
  const closeBtn = useRef<HTMLButtonElement>(null);
  // Close the drawer when the page unmounts it (route change), so the top-bar button doesn't stay "open".
  useEffect(() => () => studio.set(false), []);
  const [scope, setScope] = useState<"all" | "shortlist">("all");
  const panel = useRef<HTMLDivElement>(null);
  const current = palettes.find((p) => p.id === palette) ?? palettes[0];
  const useShortlist = scope === "shortlist" && favs.length > 1;
  const list = useShortlist ? palettes.filter((p) => favs.includes(p.id)) : palettes;
  const pos = list.findIndex((p) => p.id === palette);

  const [auto, setAuto] = useState(true);
  useEffect(() => {
    try {
      if (localStorage.getItem(SCOPE_KEY) === "shortlist") setScope("shortlist");
      if (localStorage.getItem(AUTO_KEY) === "off") setAuto(false);
    } catch { /* ignore */ }
  }, []);
  const changeScope = (s: "all" | "shortlist") => {
    setScope(s);
    try { localStorage.setItem(SCOPE_KEY, s); } catch { /* ignore */ }
  };
  const toggleAuto = () => {
    setAuto((on) => {
      try { localStorage.setItem(AUTO_KEY, on ? "off" : "on"); } catch { /* ignore */ }
      return !on;
    });
  };

  // Picking a palette by hand restarts the 15s clock. In a background tab the change waits
  // until the visitor comes back, so they see it happen.
  useEffect(() => {
    if (!auto) return;
    const next = () => themeActions.cycle(1, useShortlist);
    const onVisible = () => { if (!document.hidden) next(); };
    const timer = window.setTimeout(() => {
      if (document.hidden) document.addEventListener("visibilitychange", onVisible);
      else next();
    }, AUTO_MS);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [auto, palette, useShortlist]);

  // Keyboard: [ and ] flip palettes, Esc closes the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "[" || e.key === "]") { e.preventDefault(); themeActions.cycle(e.key === "]" ? 1 : -1, useShortlist); }
      if (e.key === "Escape" && open) studio.set(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, useShortlist]);

  // Slide-in / out.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const mobile = window.matchMedia("(max-width: 639px)").matches;
    const hidden = mobile ? { yPercent: 105, xPercent: 0 } : { xPercent: 105, yPercent: 0 };
    // Focus moves into the drawer when it opens and back to the top-bar button when it closes.
    if (open) window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 60);
    else if (el.contains(document.activeElement)) document.getElementById("theme-studio-btn")?.focus({ preventScroll: true });
    if (prefersReducedMotion()) { gsap.set(el, open ? { xPercent: 0, yPercent: 0, autoAlpha: 1 } : { ...hidden, autoAlpha: 0 }); return; }
    if (open) {
      gsap.fromTo(el, { ...hidden, autoAlpha: 1 }, { xPercent: 0, yPercent: 0, duration: 0.7, ease: "expo.out" });
      gsap.from(el.querySelectorAll(".ts-in"), { y: 18, opacity: 0, stagger: 0.04, duration: 0.6, delay: 0.15, ease: "expo.out" });
    } else {
      gsap.to(el, { ...hidden, duration: 0.45, ease: "power3.in", onComplete: () => { gsap.set(el, { autoAlpha: 0 }); } });
    }
  }, [open]);

  return (
    <>
      {/* Panel: right drawer on desktop, bottom sheet on phones. Non-modal so the page stays live. */}
      <div
        id="theme-studio"
        ref={panel}
        role="dialog"
        aria-modal="false"
        aria-label="Theme studio"
        className="invisible fixed inset-x-2 bottom-2 z-[55] max-h-[78vh] overflow-hidden rounded-[28px] border border-fg/10 bg-bg/90 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.5)] backdrop-blur-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-4 sm:max-h-none sm:w-[420px]"
      >
        <div data-lenis-prevent className="h-full max-h-[78vh] overflow-y-auto overscroll-contain p-6 sm:max-h-none">
          <div className="ts-in flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Theme studio</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">Find your colours</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">Every choice repaints the whole page live — scroll behind this panel to judge it in context.</p>
            </div>
            <button ref={closeBtn} type="button" onClick={() => setOpen(false)} aria-label="Close theme studio" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-fg/10 transition-transform hover:rotate-90">
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Quick flip: step through palettes (or the shortlist) without scrolling the list. */}
          <div className="ts-in mt-5 flex items-center gap-1 rounded-full border border-fg/10 p-1">
            <button type="button" onClick={() => themeActions.cycle(-1, useShortlist)} aria-label="Previous palette" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-fg/[0.06] hover:text-ink">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="flex min-w-0 flex-1 items-center justify-center gap-2 text-sm" aria-live="polite">
              <Swatch p={current} />
              <span className="truncate font-medium">{current.name}</span>
              <span className="font-mono text-[11px] text-dim">{pos + 1}/{list.length}</span>
            </span>
            <button type="button" onClick={() => themeActions.cycle(1, useShortlist)} aria-label="Next palette" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-fg/[0.06] hover:text-ink">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <section className="ts-in mt-7">
            <h3 className="font-mono text-[11px] text-dim">APPEARANCE</h3>
            <div role="radiogroup" aria-label="Appearance" className="mt-3 grid grid-cols-3 gap-2">
              {MODES.map(({ mode: m, label, Icon }) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); themeActions.setMode(m, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-sm font-medium transition-colors ${mode === m ? "border-accent bg-accent/10 text-ink" : "border-fg/10 text-muted hover:border-fg/25 hover:text-ink"}`}
                >
                  <Icon className="h-4 w-4" />{label}
                </button>
              ))}
            </div>
          </section>

          <section className="ts-in mt-7">
            <h3 className="flex items-center gap-2 font-mono text-[11px] text-dim"><Layers className="h-3.5 w-3.5" /> SURFACE STYLE</h3>
            <div role="radiogroup" aria-label="Surface style" className="mt-3 grid grid-cols-2 gap-2">
              {surfaces.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={surface === s.id}
                  onClick={() => themeActions.setSurface(s.id)}
                  className={`rounded-2xl border px-3 py-3 text-left transition-colors ${surface === s.id ? "border-accent bg-accent/10" : "border-fg/10 hover:border-fg/25"}`}
                >
                  <span className="block text-sm font-medium">{s.name}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted">{s.note}</span>
                </button>
              ))}
            </div>

            <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${glassy ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`} aria-hidden={!glassy}>
              <div className="overflow-hidden">
                <div className="rounded-2xl border border-fg/10 px-4 py-3">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="ts-glass" className="font-medium text-ink">Glass strength</label>
                    <span className="font-mono text-accent">{glassLevels.find((g) => g.id === glass)?.name}</span>
                  </div>
                  <input
                    id="ts-glass"
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={Number(glass)}
                    tabIndex={glassy ? 0 : -1}
                    onChange={(e) => themeActions.setGlass(e.target.value as GlassLevel)}
                    aria-valuetext={glassLevels.find((g) => g.id === glass)?.name}
                    className="evo-range mt-3 w-full"
                    style={{ ["--p" as string]: `${(Number(glass) - 1) * 25}%` }}
                  />
                  <div className="mt-1.5 flex justify-between font-mono text-[10px] text-dim"><span>Barely frosted</span><span>Deep glass</span></div>
                </div>
              </div>
            </div>
          </section>

          <section className="ts-in mt-7">
            <h3 className="font-mono text-[11px] text-dim">CORNERS</h3>
            <div role="radiogroup" aria-label="Corner style" className="mt-3 grid grid-cols-3 gap-2">
              {cornerStyles.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={corners === c.id}
                  onClick={() => themeActions.setCorners(c.id)}
                  className={`flex flex-col items-center gap-2 border px-3 py-3 text-sm font-medium transition-colors ${corners === c.id ? "border-accent bg-accent/10 text-ink" : "border-fg/10 text-muted hover:border-fg/25 hover:text-ink"}`}
                  style={{ borderRadius: c.id === "sharp" ? 8 : c.id === "round" ? 22 : 16 }}
                >
                  <span aria-hidden="true" className="h-5 w-7 border-2 border-current" style={{ borderRadius: c.id === "sharp" ? 2 : c.id === "round" ? 10 : 6 }} />
                  {c.name}
                </button>
              ))}
            </div>
          </section>

          <section className="ts-in mt-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-mono text-[11px] text-dim">PALETTES · {palettes.length}</h3>
              <div role="radiogroup" aria-label="Arrows cycle through" className="flex rounded-full border border-fg/10 p-0.5 text-xs">
                {(["all", "shortlist"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={scope === s}
                    disabled={s === "shortlist" && favs.length < 2}
                    onClick={() => changeScope(s)}
                    className={`rounded-full px-3 py-1.5 transition-colors disabled:opacity-40 ${scope === s ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}
                  >
                    {s === "all" ? "Cycle all" : `Shortlist (${favs.length})`}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Star palettes to shortlist them, then flip between them with ‹ › at the top of this panel or the <kbd className="rounded border border-fg/15 px-1 font-mono">[</kbd> <kbd className="rounded border border-fg/15 px-1 font-mono">]</kbd> keys while you scroll.
            </p>
            <button
              type="button"
              role="switch"
              aria-checked={auto}
              onClick={toggleAuto}
              className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-fg/10 px-4 py-3 text-left transition-colors hover:border-fg/25"
            >
              <span>
                <span className="block text-sm font-medium text-ink">Auto-change every 15 sec</span>
                <span className="block text-xs text-muted">{useShortlist ? "Steps through your shortlist" : "Steps through all palettes"}</span>
              </span>
              <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${auto ? "bg-accent" : "bg-fg/15"}`} aria-hidden="true">
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-bg shadow transition-transform ${auto ? "translate-x-[18px]" : "translate-x-0.5"}`} />
              </span>
            </button>

            <ul className="mt-4 grid grid-cols-2 gap-3">
              {palettes.map((p) => {
                const on = p.id === palette;
                const fav = favs.includes(p.id);
                return (
                  <li key={p.id} className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${on ? "border-accent ring-2 ring-accent/30" : "border-fg/10 hover:border-fg/30"}`}>
                    <button type="button" onClick={() => themeActions.setPalette(p.id)} aria-pressed={on} aria-label={`Use ${p.name} palette`} className="block w-full text-left">
                      <span className="grid h-20 grid-cols-2">
                        <Mini c={p.dark} dark />
                        <Mini c={p.light} dark={false} />
                      </span>
                      <span className="block px-3 pb-3 pt-2.5">
                        <span className="flex items-center gap-1.5 text-sm font-semibold">{p.name}{p.id === DEFAULT_PALETTE ? <span className="rounded-full bg-fg/[0.07] px-1.5 font-mono text-[9px] text-muted">DEFAULT</span> : null}</span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-muted">{p.mood}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => themeActions.toggleFav(p.id)}
                      aria-pressed={fav}
                      aria-label={fav ? `Remove ${p.name} from shortlist` : `Add ${p.name} to shortlist`}
                      className={`absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full backdrop-blur transition-colors ${fav ? "bg-black/50 text-[#facc15]" : "bg-black/35 text-white/80 hover:text-white"}`}
                    >
                      <Star className="h-4 w-4" fill={fav ? "currentColor" : "none"} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="ts-in mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-fg/10 pt-5">
            <p className="text-xs text-muted">
              Now: <span className="font-medium text-ink">{current.name}</span> · {mode === "system" ? "System" : mode === "dark" ? "Dark" : "Light"} · {surfaces.find((s) => s.id === surface)?.name}{glassy ? ` (${glassLevels.find((g) => g.id === glass)?.name.toLowerCase()})` : ""} · {cornerStyles.find((c) => c.id === corners)?.name}
              <br />Saved automatically in this browser.
            </p>
            <button type="button" onClick={() => themeActions.reset()} className="flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent">
              <RotateCcw className="h-4 w-4" /> Reset to default
            </button>
          </section>
        </div>
      </div>
    </>
  );
}
