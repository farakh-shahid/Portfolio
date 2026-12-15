"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type SegOption<T extends string> = { id: T; label: ReactNode; disabled?: boolean; title?: string };

/**
 * Segmented control with a pill that glides to the active option.
 * The pill is measured from the active button, so labels can be any width.
 */
export default function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className = "",
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current?.querySelector<HTMLButtonElement>(`[data-seg="${value}"]`);
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [value, options.length]);

  const pad = size === "sm" ? "px-3 py-1.5 text-xs" : size === "lg" ? "px-6 py-3 text-[15px]" : "px-4 py-2 text-sm";

  return (
    <div ref={wrap} role="group" aria-label={label} className={`relative inline-flex max-w-full overflow-x-auto rounded-full border hairline bg-fg/[0.03] p-1 ${className}`}>
      {pill ? (
        <span
          aria-hidden="true"
          className="seg-pill absolute bottom-1 top-1 rounded-full bg-accent shadow-[0_6px_24px_-6px_rgb(var(--glow)/0.6)]"
          style={{ transform: `translateX(${pill.x - 4}px)`, width: pill.w, left: 4 }}
        />
      ) : null}
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          data-seg={o.id}
          title={o.title}
          disabled={o.disabled}
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={`relative z-10 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-35 ${pad} ${o.id === value ? "text-bg" : "text-muted hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
