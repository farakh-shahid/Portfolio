/**
 * Colour identities for the Theme studio. Each palette is designed twice — once for dark, once for
 * light — rather than inverted. Only base colours are listed; glows, glass, shadows and grid lines
 * are derived so every palette gets the same craft. `signal` matches the original tokens in globals.css.
 */

export type SchemeColors = {
  bg: string; bg2: string; panel: string;
  ink: string; muted: string; dim: string;
  accent: string; accent2: string; warm: string;
  orbs: [string, string, string];
  orbOpacity?: number;
};

export type Palette = { id: string; name: string; mood: string; dark: SchemeColors; light: SchemeColors };

export const DEFAULT_PALETTE = "quiet";

export const palettes: Palette[] = [
  {
    id: "signal", name: "Signal", mood: "Aqua & periwinkle — the original",
    dark: { bg: "#06070a", bg2: "#0b0d12", panel: "#0f1218", ink: "#edeef1", muted: "#8f95a0", dim: "#7b808a", accent: "#5eead4", accent2: "#7aa2ff", warm: "#f5b971", orbs: ["#0f766e", "#1d3a8a", "#134e4a"] },
    light: { bg: "#f5f7f6", bg2: "#ebf0ee", panel: "#ffffff", ink: "#0a1413", muted: "#4b5957", dim: "#606d69", accent: "#0b776d", accent2: "#3654d1", warm: "#b9530b", orbs: ["#8ff0dc", "#c3cefd", "#b8f3d6"] },
  },
  {
    id: "aurora", name: "Aurora Violet", mood: "Lavender light with orchid highlights",
    dark: { bg: "#09070f", bg2: "#0e0b17", panel: "#14101f", ink: "#efeaf8", muted: "#9a93ab", dim: "#827b93", accent: "#b79cff", accent2: "#f0a6e8", warm: "#ffc78a", orbs: ["#4c1d95", "#831843", "#312e81"] },
    light: { bg: "#f7f5fb", bg2: "#efebf6", panel: "#ffffff", ink: "#160f24", muted: "#554c66", dim: "#6e6680", accent: "#6d3fd6", accent2: "#b02d8f", warm: "#b45309", orbs: ["#ddd0ff", "#fbcfe8", "#c7d2fe"] },
  },
  {
    id: "cobalt", name: "Cobalt Night", mood: "Electric blue and cyan, crisp and technical",
    dark: { bg: "#050812", bg2: "#0a0f1d", panel: "#0f1626", ink: "#e8eefb", muted: "#8b97ad", dim: "#768198", accent: "#6ea8ff", accent2: "#4fe3f0", warm: "#c4a1ff", orbs: ["#1e3a8a", "#0e7490", "#312e81"] },
    light: { bg: "#f3f6fc", bg2: "#e8eef8", panel: "#ffffff", ink: "#0b1324", muted: "#475569", dim: "#5b6a81", accent: "#1d4ed8", accent2: "#0e7490", warm: "#7c3aed", orbs: ["#bfdbfe", "#a5f3fc", "#ddd6fe"] },
  },
  {
    id: "graphite", name: "Graphite Mono", mood: "Monochrome precision, one gold spark",
    dark: { bg: "#09090b", bg2: "#0f0f12", panel: "#151518", ink: "#f4f4f5", muted: "#a1a1aa", dim: "#818189", accent: "#fafafa", accent2: "#a1a1aa", warm: "#facc15", orbs: ["#27272a", "#3f3f46", "#18181b"], orbOpacity: 0.75 },
    light: { bg: "#fafafa", bg2: "#f1f1f2", panel: "#ffffff", ink: "#09090b", muted: "#52525b", dim: "#6b6b74", accent: "#18181b", accent2: "#52525b", warm: "#a16207", orbs: ["#e4e4e7", "#d4d4d8", "#f4f4f5"], orbOpacity: 0.8 },
  },
  {
    id: "emerald", name: "Emerald Grove", mood: "Fresh greens with a lime edge",
    dark: { bg: "#050a07", bg2: "#09110c", panel: "#0e1812", ink: "#e9f5ee", muted: "#8fa597", dim: "#72867a", accent: "#4ade80", accent2: "#d4f87a", warm: "#fbbf24", orbs: ["#065f46", "#3f6212", "#14532d"] },
    light: { bg: "#f3f8f4", bg2: "#e7f0e9", panel: "#ffffff", ink: "#0b1a10", muted: "#4a5d50", dim: "#5c6e62", accent: "#047857", accent2: "#4d7c0f", warm: "#b45309", orbs: ["#bbf7d0", "#d9f99d", "#a7f3d0"] },
  },
  {
    id: "ember", name: "Ember Forge", mood: "Warm amber, molten orange, rose",
    dark: { bg: "#0b0806", bg2: "#120d0a", panel: "#19120e", ink: "#f5ede6", muted: "#a8998c", dim: "#8b7f74", accent: "#ff9a5a", accent2: "#ffd27a", warm: "#ff7a8a", orbs: ["#7c2d12", "#78350f", "#4c0519"] },
    light: { bg: "#fbf7f2", bg2: "#f4ece3", panel: "#fffdfa", ink: "#1f130b", muted: "#5e4c3f", dim: "#78665a", accent: "#b8460e", accent2: "#8a5a00", warm: "#be123c", orbs: ["#fed7aa", "#fde68a", "#fecdd3"] },
  },
  {
    id: "ocean", name: "Deep Ocean", mood: "Sky blue over sea green",
    dark: { bg: "#03101a", bg2: "#061722", panel: "#0a1f2d", ink: "#e6f3f8", muted: "#8aa5b3", dim: "#718c99", accent: "#38bdf8", accent2: "#2dd4bf", warm: "#fda4af", orbs: ["#075985", "#115e59", "#0c4a6e"] },
    light: { bg: "#f0f7fa", bg2: "#e2eff5", panel: "#ffffff", ink: "#06202c", muted: "#435e6b", dim: "#536e7b", accent: "#0369a1", accent2: "#0f766e", warm: "#be123c", orbs: ["#bae6fd", "#99f6e4", "#cffafe"] },
  },
  {
    id: "rose", name: "Rosé Gold", mood: "Soft rose, gilded accents",
    dark: { bg: "#0c0809", bg2: "#130d0f", panel: "#1a1215", ink: "#f7ecee", muted: "#a8959a", dim: "#8d7b80", accent: "#fda4af", accent2: "#f5cf7a", warm: "#c4b5fd", orbs: ["#881337", "#78350f", "#4c1d95"] },
    light: { bg: "#fbf6f5", bg2: "#f5ebe9", panel: "#ffffff", ink: "#22111a", muted: "#634b53", dim: "#7c646c", accent: "#be123c", accent2: "#92600a", warm: "#6d28d9", orbs: ["#fecdd3", "#fde68a", "#e9d5ff"] },
  },
  {
    id: "nordic", name: "Nordic Frost", mood: "Muted ice, sage and sand",
    dark: { bg: "#0d1117", bg2: "#121821", panel: "#18202b", ink: "#e5ecf4", muted: "#95a3b5", dim: "#7d8a9b", accent: "#88c0d0", accent2: "#a3be8c", warm: "#ebcb8b", orbs: ["#1e3a5f", "#2e4a3a", "#3b4252"] },
    light: { bg: "#f2f5f8", bg2: "#e6ecf2", panel: "#ffffff", ink: "#121a24", muted: "#4a5868", dim: "#5c697a", accent: "#2f6b85", accent2: "#4f7a3a", warm: "#9a5b12", orbs: ["#cfe3ee", "#d8e8cf", "#e2e8f0"] },
  },
  {
    id: "synth", name: "Neon Synth", mood: "Hot magenta meets electric cyan",
    dark: { bg: "#0a0612", bg2: "#100a1b", panel: "#170f26", ink: "#f5eefc", muted: "#a597b8", dim: "#867a97", accent: "#ff5fb7", accent2: "#5ef1ff", warm: "#ffd36b", orbs: ["#86198f", "#0e7490", "#4c1d95"] },
    light: { bg: "#fbf5fb", bg2: "#f4eaf4", panel: "#ffffff", ink: "#1e0b22", muted: "#5f4a66", dim: "#76627e", accent: "#c01574", accent2: "#0e7490", warm: "#a35c00", orbs: ["#fbcfe8", "#a5f3fc", "#e9d5ff"] },
  },
  {
    id: "solar", name: "Solar Flare", mood: "Sunlit yellow and tangerine",
    dark: { bg: "#0a0905", bg2: "#110f08", panel: "#18150c", ink: "#f8f3e3", muted: "#a9a28a", dim: "#88826d", accent: "#fde047", accent2: "#fb923c", warm: "#f472b6", orbs: ["#713f12", "#7c2d12", "#422006"] },
    light: { bg: "#fbfaf2", bg2: "#f4f1e2", panel: "#fffef9", ink: "#1c1907", muted: "#5b5638", dim: "#716d4e", accent: "#a16207", accent2: "#c2410c", warm: "#be185d", orbs: ["#fef08a", "#fed7aa", "#fde68a"] },
  },
  {
    id: "copper", name: "Copper & Moss", mood: "Earthy copper with moss green",
    dark: { bg: "#0a0b08", bg2: "#10120d", panel: "#171a13", ink: "#f1efe6", muted: "#a3a08f", dim: "#878474", accent: "#e8a36e", accent2: "#a8d08d", warm: "#e6c76a", orbs: ["#7c3a10", "#365314", "#422006"] },
    light: { bg: "#f6f5ef", bg2: "#edebe1", panel: "#fffefa", ink: "#1a1a10", muted: "#55533f", dim: "#6a6854", accent: "#9a4a14", accent2: "#4d6b2a", warm: "#8a6300", orbs: ["#fcd9bd", "#d9f99d", "#fef3c7"] },
  },
  {
    // From design concept 1 (Quiet Precision): white paper, near-black ink, one cobalt accent, almost no glow.
    id: "quiet", name: "Quiet Precision", mood: "Paper white, ink black, one cobalt accent",
    dark: { bg: "#0b0b0d", bg2: "#111113", panel: "#161619", ink: "#ededef", muted: "#a1a1a8", dim: "#818188", accent: "#8a9bff", accent2: "#5eead4", warm: "#f87171", orbs: ["#1e2a6e", "#18181b", "#1f1f24"], orbOpacity: 0.35 },
    light: { bg: "#ffffff", bg2: "#f6f6f7", panel: "#ffffff", ink: "#111113", muted: "#4a4a52", dim: "#5b5b63", accent: "#2c46f5", accent2: "#0f766e", warm: "#b4232c", orbs: ["#eaeaec", "#e0e5ff", "#f4f4f5"], orbOpacity: 0.5 },
  },
  {
    // From design concept 5 (Aurora Glass): misty blue-grey, frosted white glass, periwinkle/pink/sky aurora.
    id: "aurora-glass", name: "Aurora Glass", mood: "Frosted glass over a pastel aurora",
    dark: { bg: "#0a0c14", bg2: "#10131d", panel: "#161a27", ink: "#f1f2f6", muted: "#a3a7b6", dim: "#7f8494", accent: "#9fb1ff", accent2: "#f9a8d4", warm: "#7dd3fc", orbs: ["#3b4bb8", "#9d2a6a", "#0e6a99"], orbOpacity: 0.7 },
    light: { bg: "#edf0f6", bg2: "#e3e8f1", panel: "#ffffff", ink: "#1d1d1f", muted: "#515154", dim: "#65656b", accent: "#3b5bdb", accent2: "#b0337a", warm: "#0b6f9e", orbs: ["#a5b4fc", "#f9a8d4", "#7dd3fc"], orbOpacity: 0.85 },
  },
  {
    // Made for the Frosted glass surface: near-black with steel-teal light, like frosted glass over a dark 3D wave.
    id: "midnight-frost", name: "Midnight Frost", mood: "Frosted glass over deep teal waves",
    dark: { bg: "#050709", bg2: "#0a0e12", panel: "#10161b", ink: "#eef4f7", muted: "#a3b3bc", dim: "#74858f", accent: "#7cc8df", accent2: "#5b8fc4", warm: "#d9bf8f", orbs: ["#0f5a70", "#1e4775", "#0b3344"], orbOpacity: 0.8 },
    light: { bg: "#e8eef1", bg2: "#dde6ea", panel: "#f7fafb", ink: "#0c1418", muted: "#435259", dim: "#58676f", accent: "#1c6a85", accent2: "#2d5c90", warm: "#86642a", orbs: ["#8fcbdd", "#a3bfe4", "#bfe2ec"], orbOpacity: 0.9 },
  },
  {
    // Soft lavender, coral and deep indigo: bright, friendly gradients on a near-white canvas.
    id: "iris-bloom", name: "Iris Bloom", mood: "Lavender, coral and deep indigo",
    dark: { bg: "#100d1c", bg2: "#161226", panel: "#1d1830", ink: "#f3f0fb", muted: "#b6b0d2", dim: "#8f89b0", accent: "#ab9cff", accent2: "#f59ac0", warm: "#ffb59a", orbs: ["#4b36a8", "#8a3d8f", "#2d2a7a"], orbOpacity: 0.75 },
    light: { bg: "#faf9fc", bg2: "#f3f0fa", panel: "#ffffff", ink: "#1b1630", muted: "#4f4868", dim: "#655e80", accent: "#4f33b3", accent2: "#b3357a", warm: "#a8481f", orbs: ["#c9c1ff", "#f7c3d6", "#e4dcff"], orbOpacity: 0.95 },
  },
];

export const surfaces = [
  { id: "glass", name: "Glass", note: "Frosted, translucent panels" },
  { id: "frosted", name: "Frosted glass", note: "Deep frost over flowing colour" },
  { id: "gradient", name: "Gradient edge", note: "Glass with an accent-to-accent rim" },
  { id: "solid", name: "Solid", note: "Opaque panels, crisp edges" },
  { id: "soft", name: "Soft", note: "No borders, gently raised" },
  { id: "tinted", name: "Tinted", note: "A wash of the palette's accent" },
  { id: "paper", name: "Paper", note: "Opaque cards with deep shadows" },
  { id: "matte", name: "Matte", note: "Solid with a fine print grain" },
  { id: "outline", name: "Outline", note: "Line-only, editorial" },
] as const;
export type SurfaceId = (typeof surfaces)[number]["id"];
export const DEFAULT_SURFACE: SurfaceId = "solid";

/** Glass strength, 1 (barely frosted) to 5 (deep glass). Applies to the Glass, Frosted glass and Gradient edge surfaces. */
export const glassLevels = [
  { id: "1", name: "Barely" },
  { id: "2", name: "Light" },
  { id: "3", name: "Medium" },
  { id: "4", name: "Strong" },
  { id: "5", name: "Deep" },
] as const;
export type GlassLevel = (typeof glassLevels)[number]["id"];
export const DEFAULT_GLASS: GlassLevel = "3";

/** Corner style for panels and cards (pills and dots stay round). */
export const cornerStyles = [
  { id: "sharp", name: "Sharp" },
  { id: "rounded", name: "Rounded" },
  { id: "round", name: "Extra round" },
] as const;
export type CornerStyle = (typeof cornerStyles)[number]["id"];
export const DEFAULT_CORNERS: CornerStyle = "rounded";

const rgb = (hex: string) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

function tokens(c: SchemeColors, scheme: "dark" | "light"): Record<string, string> {
  const ink = rgb(c.ink);
  const base: Record<string, string> = {
    "--bg": c.bg, "--bg-2": c.bg2, "--panel": c.panel, "--ink": c.ink, "--muted": c.muted, "--dim": c.dim,
    "--accent": c.accent, "--accent-2": c.accent2, "--warm": c.warm,
    "--glow": rgb(c.accent), "--glow-2": rgb(c.accent2), "--glow-warm": rgb(c.warm),
    "--orb-1": c.orbs[0], "--orb-2": c.orbs[1], "--orb-3": c.orbs[2],
  };
  if (scheme === "dark") {
    return { ...base, "--fg": "#ffffff", "--orb-opacity": String(c.orbOpacity ?? 0.55), "--preview-shadow": `0 40px 120px -20px rgb(${rgb(c.accent)} / 0.35)` };
  }
  return {
    ...base,
    "--fg": c.ink,
    "--orb-opacity": String(c.orbOpacity ?? 0.6),
    "--grid-line": `rgb(${ink} / 0.055)`,
    "--glass-border": `rgb(${ink} / 0.08)`,
    "--glass-shadow": `0 1px 0 rgb(255 255 255 / 0.9) inset, 0 18px 48px -18px rgb(${ink} / 0.18)`,
    "--card-shadow": `0 1px 2px rgb(${ink} / 0.05), 0 24px 60px -28px rgb(${ink} / 0.22)`,
    "--nav-shadow": `0 12px 36px -12px rgb(${ink} / 0.22)`,
    "--scrim": `rgb(${ink} / 0.38)`,
    "--preview-shadow": `0 40px 100px -30px rgb(${ink} / 0.35)`,
  };
}

/** Build-time CSS: one rule per palette × scheme, keyed on <html data-palette data-scheme>. */
export function paletteCss(): string {
  return palettes
    .flatMap((p) =>
      (["dark", "light"] as const).map((s) => {
        const body = Object.entries(tokens(p[s], s)).map(([k, v]) => `${k}:${v}`).join(";");
        return `[data-palette="${p.id}"][data-scheme="${s}"]{${body}}`;
      }),
    )
    .join("\n");
}
