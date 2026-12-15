import { clean, isDraft, isSample, tagLabel } from "@final/lib/sample";

/** Dashed tag that marks content still waiting for real details ("Sample") or for review ("Draft"). */
export function SampleTag({ className = "", label = "Sample" }: { className?: string; label?: string }) {
  const draft = label === "Draft";
  return (
    <span
      title={draft ? "Drafted for review" : "Placeholder — replace with real details"}
      className={`ml-2 inline-flex translate-y-[-1px] items-center rounded-full border border-dashed px-1.5 py-px align-middle font-mono text-[9px] font-medium uppercase tracking-wider ${draft ? "border-accent-2/70 text-accent-2" : "border-warm/70 text-warm"} ${className}`}
    >
      {label}
    </span>
  );
}

/** Renders a content string, tagging it when it is a placeholder or a draft. */
export function T({ s }: { s: string }) {
  return <>{clean(s)}{isSample(s) ? <SampleTag label={tagLabel(s)} /> : null}</>;
}

export { isDraft };
