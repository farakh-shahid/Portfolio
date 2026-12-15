"use client";

import { ArrowUpRight, Loader2, Mail, Send, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/components/Providers";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { profile } from "@/lib/content";

const TOPICS = ["Full-time role", "Contract / consulting", "Technical leadership", "Just saying hi"] as const;
type Status = "idle" | "sending" | "sent" | "mailto" | "error";
type Errors = Partial<Record<"name" | "email" | "message", string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * "Send a message" dialog.
 * Opens by growing out of the button that was clicked (a circular reveal), fields rise in one by one,
 * the send button turns into a paper plane that flies off, and a drawn check confirms delivery.
 * Posts JSON to profile.formEndpoint (Formspree-compatible). Without an endpoint it hands the message
 * to the visitor's email app instead, so it works before the form service is set up.
 */
export default function ContactForm({ open, onClose, origin }: { open: boolean; onClose: () => void; origin: { x: number; y: number } | null }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !open) return null;
  return createPortal(<Dialog onClose={onClose} origin={origin} />, document.body);
}

function Dialog({ onClose, origin }: { onClose: () => void; origin: { x: number; y: number } | null }) {
  const { lockScroll } = useApp();
  const shell = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const closing = useRef(false);
  const intro = useRef<gsap.Context | null>(null);
  const titleId = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [vals, setVals] = useState({ name: "", email: "", company: "", message: "", _gotcha: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);

  const set = (k: keyof typeof vals) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    setVals((s) => ({ ...s, [k]: v }));
    if (touched) setErrors(validate({ ...vals, [k]: v }));
  };

  // Circle origin, relative to the card: the centre of the button that opened the dialog.
  const circleAt = () => {
    const r = card.current!.getBoundingClientRect();
    const o = origin ?? { x: r.left + r.width / 2, y: r.bottom };
    return `${Math.round(o.x - r.left)}px ${Math.round(o.y - r.top)}px`;
  };

  useLayoutEffect(() => {
    const wasLocked = document.documentElement.style.overflow === "hidden";
    lockScroll(true);
    const prev = document.activeElement as HTMLElement | null;
    const first = () => form.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true });
    // Fallback in case the opening animation is interrupted.
    const focusTimer = window.setTimeout(() => { if (!card.current?.contains(document.activeElement)) first(); }, 1300);
    if (prefersReducedMotion()) {
      first();
    } else {
      // Strict mode runs this effect twice. gsap.from() treats the values it
      // finds on the second run as the destination, so the fields were freezing
      // almost invisible. fromTo states the end explicitly, and reverting the
      // first context lets the second run start clean.
      intro.current = gsap.context(() => {
        const at = circleAt();
        const tl = gsap.timeline({ onComplete: first });
        tl.fromTo(shell.current, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0)
          .fromTo(card.current, { clipPath: `circle(0px at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 0.95, ease: "power3.inOut", clearProps: "clipPath" }, 0)
          .fromTo(card.current!.querySelectorAll(".cf-in"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "power3.out", clearProps: "transform" }, 0.35);
      });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); close(); return; }
      if (e.key === "Tab" && card.current) {
        // Keep focus inside the dialog.
        const f = [...card.current.querySelectorAll<HTMLElement>("button, input, textarea, a[href]")].filter((el) => !el.hasAttribute("disabled") && el.tabIndex !== -1 && el.offsetParent !== null);
        if (!f.length) return;
        const [a, z] = [f[0], f[f.length - 1]];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey, true);
      if (!closing.current) intro.current?.revert();
      intro.current = null;
      if (!wasLocked) lockScroll(false);
      prev?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    intro.current?.kill();
    if (prefersReducedMotion() || !card.current) { onClose(); return; }
    const at = circleAt();
    gsap.timeline({ onComplete: onClose })
      .to(card.current, { clipPath: `circle(0px at ${at})`, duration: 0.6, ease: "power3.in" }, 0)
      .to(shell.current, { opacity: 0, duration: 0.45, ease: "power2.in" }, 0.15);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(vals);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const bad = form.current?.querySelector<HTMLElement>(`[name=${Object.keys(errs)[0]}]`);
      bad?.focus();
      if (!prefersReducedMotion()) gsap.fromTo(form.current!.querySelectorAll(".cf-field[data-bad=true]"), { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.35)" });
      return;
    }
    if (vals._gotcha) { setStatus("sent"); return; } // bots fill the hidden field
    setStatus("sending");
    const plane = card.current?.querySelector(".cf-plane");
    if (plane && !prefersReducedMotion()) gsap.fromTo(plane, { x: 0, y: 0, rotate: 0, opacity: 1 }, { x: 140, y: -60, rotate: -18, opacity: 0, duration: 0.9, ease: "power2.in" });

    const subject = `Portfolio enquiry · ${topic}`;
    if (!profile.formEndpoint) {
      const body = `${vals.message}\n\n— ${vals.name}${vals.company ? `, ${vals.company}` : ""}\n${vals.email}`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.setTimeout(() => setStatus("mailto"), 700);
      return;
    }
    try {
      const res = await fetch(profile.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: vals.name, email: vals.email, company: vals.company, topic, message: vals.message, _subject: subject, _replyto: vals.email, _gotcha: vals._gotcha }),
      });
      if (!res.ok) throw new Error(String(res.status));
      window.setTimeout(() => setStatus("sent"), 500);
    } catch {
      setStatus("error");
    }
  };

  // Success / hand-off panel animation.
  useEffect(() => {
    if (status !== "sent" && status !== "mailto") return;
    const el = card.current?.querySelector(".cf-done");
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelector(".cf-ring"), { strokeDashoffset: 176 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" });
      gsap.fromTo(el.querySelector(".cf-tick"), { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", delay: 0.6 });
      gsap.fromTo(el.querySelectorAll(".cf-done-in"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power3.out", delay: 0.5 });
    });
    return () => ctx.revert();
  }, [status]);

  const done = status === "sent" || status === "mailto";
  return (
    <div ref={shell} className="fixed inset-0 z-[95] flex items-end justify-center bg-bg/60 p-2 backdrop-blur-md sm:items-center sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }} data-lenis-prevent>
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="glass elev relative isolate max-h-[92vh] w-full max-w-[580px] overflow-y-auto overscroll-contain rounded-[32px] !bg-bg/85 p-6 sm:p-9"
      >
        <div className="aurora -z-10 opacity-60" aria-hidden="true">
          <span className="orb-1 -left-20 -top-24 h-72 w-72" />
          <span className="orb-2 -bottom-28 -right-16 h-72 w-72" style={{ animationDelay: "-6s" }} />
        </div>

        <button type="button" onClick={close} aria-label="Close" className="cf-in absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border border-fg/10 text-muted transition-[transform,color] duration-300 hover:rotate-90 hover:text-ink">
          <X className="h-4 w-4" />
        </button>

        {done ? (
          <div className="cf-done flex flex-col items-center py-10 text-center" aria-live="polite">
            <svg viewBox="0 0 64 64" className="h-20 w-20 text-accent" aria-hidden="true">
              <circle className="cf-ring" cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="176" strokeLinecap="round" transform="rotate(-90 32 32)" />
              <path className="cf-tick" d="M21 33 l7 7 l15 -16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" />
            </svg>
            <h2 id={titleId} className="cf-done-in mt-6 text-2xl font-semibold tracking-[-0.03em]">
              {status === "sent" ? <>Thanks, {vals.name.split(" ")[0]}. <span className="serif-accent font-normal text-accent">Message sent.</span></> : <>Your email app <span className="serif-accent font-normal text-accent">is ready.</span></>}
            </h2>
            <p className="cf-done-in mt-3 max-w-sm text-sm leading-relaxed text-muted">
              {status === "sent"
                ? `It's on its way to ${profile.name.split(" ").slice(-1)[0]}. A reply will come to ${vals.email}.`
                : `Your message is filled in. Press send there. If nothing opened, write to ${profile.email}.`}
            </p>
            <button type="button" onClick={close} className="cf-done-in mt-8 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-bg transition-transform hover:scale-[1.03]">Close</button>
          </div>
        ) : (
          <>
            <p className="cf-in eyebrow">Send a message</p>
            <h2 id={titleId} className="cf-in mt-3 pr-10 text-[clamp(26px,4vw,34px)] font-semibold leading-tight tracking-[-0.035em]">
              Tell me what you&apos;re <span className="serif-accent font-normal text-accent">building.</span>
            </h2>

            <form ref={form} onSubmit={submit} noValidate className="mt-7 space-y-4">
              <fieldset className="cf-in">
                <legend className="mb-2.5 font-mono text-[11px] text-dim">WHAT&apos;S IT ABOUT?</legend>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Topic">
                  {TOPICS.map((t) => (
                    <button key={t} type="button" role="radio" aria-checked={topic === t} onClick={() => setTopic(t)}
                      className={`rounded-full border px-3.5 py-2 text-[13px] font-medium transition-all duration-300 ${topic === t ? "border-accent bg-accent text-bg shadow-[0_6px_20px_-8px_rgb(var(--glow)/0.8)]" : "border-fg/15 text-muted hover:border-fg/30 hover:text-ink"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name" name="name" value={vals.name} onChange={set("name")} error={errors.name} autoComplete="name" required />
                <Field label="Email" name="email" type="email" value={vals.email} onChange={set("email")} error={errors.email} autoComplete="email" required />
              </div>
              <Field label="Company (optional)" name="company" value={vals.company} onChange={set("company")} autoComplete="organization" />
              <Field label="Message" name="message" value={vals.message} onChange={set("message")} error={errors.message} textarea required hint={`${vals.message.trim().length}/2000`} />

              {/* Honeypot: hidden from people, filled by bots. */}
              <input type="text" name="_gotcha" value={vals._gotcha} onChange={set("_gotcha")} tabIndex={-1} autoComplete="off" className="absolute left-[-9999px] h-0 w-0 opacity-0" aria-hidden="true" />

              {status === "error" ? (
                <p className="cf-in rounded-2xl border border-warm/40 bg-warm/10 px-4 py-3 text-sm text-ink" role="alert">
                  That didn&apos;t go through. Try again, or email <a href={`mailto:${profile.email}`} className="font-semibold text-accent underline underline-offset-2">{profile.email}</a> directly.
                </p>
              ) : null}

              <div className="cf-in flex flex-col-reverse items-stretch justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                <a href={`mailto:${profile.email}`} className="flex items-center justify-center gap-1.5 text-sm text-muted transition-colors hover:text-ink">
                  <Mail className="h-4 w-4" /> or email directly <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button type="submit" disabled={status === "sending"}
                  className="group relative flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-accent to-accent-2 px-7 py-3.5 font-semibold text-bg shadow-[0_14px_40px_-14px_rgb(var(--glow)/0.9)] transition-transform duration-300 hover:scale-[1.03] disabled:cursor-wait disabled:opacity-90">
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
                  {status === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <>Send message <Send className="cf-plane h-4 w-4 transition-transform duration-300 group-hover:-rotate-12 group-hover:translate-x-0.5" /></>}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function validate(v: { name: string; email: string; message: string }): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Please add your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "That email doesn't look right.";
  const m = v.message.trim().length;
  if (m < 10) e.message = "A sentence or two helps (10+ characters).";
  else if (m > 2000) e.message = "Please keep it under 2,000 characters.";
  return e;
}

/** Floating-label field with an accent underline that grows on focus. */
function Field({ label, name, value, onChange, error, type = "text", textarea, required, autoComplete, hint }: {
  label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error?: string; type?: string; textarea?: boolean; required?: boolean; autoComplete?: string; hint?: string;
}) {
  const id = useId();
  const common = {
    id, name, value, onChange, required, autoComplete, placeholder: " ",
    "aria-invalid": !!error, "aria-describedby": error ? `${id}-err` : undefined,
    className: "cf-input peer block w-full rounded-2xl border border-fg/12 bg-bg/60 px-4 pb-2.5 pt-6 text-[15px] text-ink outline-none transition-[border-color,background-color,box-shadow] duration-300 focus:border-accent focus:bg-bg/80 focus:shadow-[0_0_0_4px_rgb(var(--glow)/0.14)] aria-[invalid=true]:border-warm",
  };
  return (
    <div className="cf-in cf-field relative" data-bad={!!error}>
      {textarea ? <textarea {...common} rows={5} maxLength={2400} className={`${common.className} resize-none`} /> : <input {...common} type={type} />}
      <label htmlFor={id} className="pointer-events-none absolute left-4 top-4 origin-left text-[15px] text-muted transition-all duration-300 peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px]">
        {label}
      </label>
      {hint ? <span className="pointer-events-none absolute bottom-2.5 right-4 font-mono text-[10px] text-dim">{hint}</span> : null}
      {error ? <p id={`${id}-err`} className="mt-1.5 pl-1 text-xs text-warm">{error}</p> : null}
    </div>
  );
}
