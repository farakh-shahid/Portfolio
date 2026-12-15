"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@final/components/Providers";

export default function BackToTop() {
  const { scrollTo } = useApp();
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setShow(window.scrollY > window.innerHeight * 0.8);
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const c = 2 * Math.PI * 22;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => scrollTo(0)}
      className={`glass fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full transition-all duration-500 hover:scale-105 ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="22" fill="none" style={{ stroke: "color-mix(in srgb, var(--fg) 10%, transparent)" }} strokeWidth="2" />
        <circle cx="28" cy="28" r="22" fill="none" style={{ stroke: "var(--accent)" }} strokeWidth="2" strokeDasharray={c} strokeDashoffset={c * (1 - progress)} strokeLinecap="round" />
      </svg>
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
