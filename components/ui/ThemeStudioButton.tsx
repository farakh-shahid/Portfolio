"use client";

import { Palette as PaletteIcon } from "lucide-react";
import { palettes } from "@/lib/palettes";
import { studio, useStudioOpen } from "@/lib/studioStore";
import { useTheme } from "@/lib/themeStore";
import { Swatch } from "@/components/ui/ThemeStudio";

/** Top-bar entry to the Theme studio: palette icon + the current palette's three colours. */
export default function ThemeStudioButton() {
  const open = useStudioOpen();
  const { palette } = useTheme();
  const current = palettes.find((p) => p.id === palette) ?? palettes[0];
  return (
    <button
      id="theme-studio-btn"
      type="button"
      onClick={() => studio.toggle()}
      aria-expanded={open}
      aria-controls="theme-studio"
      aria-label={`Theme studio, current palette ${current.name}`}
      title="Theme studio"
      data-cursor="Theme"
      className={`glass group flex h-10 items-center gap-1.5 rounded-full px-2.5 transition-[box-shadow,transform] duration-300 hover:scale-[1.04] sm:gap-2 sm:px-3 xl:px-2.5 2xl:px-3 ${open ? "ring-2 ring-accent/50" : ""}`}
    >
      <PaletteIcon className="hidden h-4 w-4 text-muted transition-[color,transform] duration-500 group-hover:rotate-[-18deg] group-hover:text-ink sm:block xl:hidden 2xl:block" />
      <Swatch p={current} size={12} />
    </button>
  );
}
