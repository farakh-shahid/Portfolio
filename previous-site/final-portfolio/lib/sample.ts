import { siteSettings } from "@final/lib/content";

/**
 * Placeholder convention.
 * - "SAMPLE: …" — dummy content waiting for real details. Renders with a dashed "Sample" tag.
 * - "DRAFT: …"  — text Claude wrote from your notes or from standard practice, waiting for your
 *   review. Renders with a dashed "Draft" tag. Delete the prefix once you've approved the wording.
 * Both disappear everywhere when siteSettings.showPlaceholders = false.
 */
export const SAMPLE = "SAMPLE: ";
export const DRAFT = "DRAFT: ";
export const isDraft = (s?: string | null) => !!s && s.startsWith(DRAFT);
export const isSample = (s?: string | null) => !!s && (s.startsWith(SAMPLE) || s.startsWith(DRAFT));
export const tagLabel = (s?: string | null) => (isDraft(s) ? "Draft" : "Sample");
export const clean = (s: string) => (s.startsWith(SAMPLE) ? s.slice(SAMPLE.length) : s.startsWith(DRAFT) ? s.slice(DRAFT.length) : s);
export const visible = (s?: string | null) => !!s && (siteSettings.showPlaceholders || !isSample(s));
export function keep<T>(items: T[] | undefined, text: (t: T) => string | undefined = (t) => t as unknown as string): T[] {
  return (items ?? []).filter((t) => visible(text(t)));
}
