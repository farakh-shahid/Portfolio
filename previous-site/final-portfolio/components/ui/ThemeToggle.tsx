"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";
import type { ThemeMode } from "@final/lib/theme";
import { themeActions, useTheme } from "@final/lib/themeStore";

const OPTIONS: { mode: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { mode: "light", label: "Light theme", Icon: Sun },
  { mode: "system", label: "Match system theme", Icon: Monitor },
  { mode: "dark", label: "Dark theme", Icon: Moon },
];

/** Light / System / Dark segmented switch with a sliding thumb. Shared with the Theme studio. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { mode } = useTheme();
  const thumb = useRef<HTMLSpanElement>(null);
  const group = useRef<HTMLDivElement>(null);

  // Follow the OS while in "system" mode.
  useEffect(() => {
    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => themeActions.syncSystem();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  // Slide the thumb under the active option.
  useEffect(() => {
    const btn = group.current?.querySelector<HTMLElement>(`[data-mode="${mode}"]`);
    if (!btn || !thumb.current) return;
    gsap.to(thumb.current, { x: btn.offsetLeft, duration: prefersReducedMotion() ? 0 : 0.5, ease: "expo.out" });
  }, [mode]);

  const choose = (m: ThemeMode, e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    themeActions.setMode(m, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    gsap.fromTo(e.currentTarget.querySelector("svg"), { rotate: -90, scale: 0.4 }, { rotate: 0, scale: 1, duration: 0.6, ease: "back.out(2)" });
  };

  return (
    <div ref={group} role="radiogroup" aria-label="Colour theme" className={`glass relative flex items-center rounded-full p-1 ${className}`}>
      <span ref={thumb} className="absolute left-0 top-1 h-8 w-8 rounded-full bg-ink shadow-[0_4px_14px_-4px_rgb(var(--glow)/0.6)]" aria-hidden="true" />
      {OPTIONS.map(({ mode: m, label, Icon }) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          aria-label={label}
          title={label}
          data-mode={m}
          onClick={(e) => choose(m, e)}
          className={`relative z-10 grid h-8 w-8 place-items-center rounded-full transition-colors duration-300 ${mode === m ? "text-bg" : "text-muted hover:text-ink"}`}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
