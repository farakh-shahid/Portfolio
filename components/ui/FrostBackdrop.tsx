/**
 * Page-wide colour field that glass panels blur. Without something behind them, translucent panels
 * look the same as solid ones, so this sits fixed behind all content:
 * - "Frosted glass" surface: flowing ribbons at full strength (the frosted-glass look).
 * - "Glass" surface: the same ribbons, faint, so panels pick up a little colour.
 * - Every other surface: hidden (display: none, so it costs nothing).
 * Colours come from the active palette (accent, accent-2, orbs), so it re-tints with every theme.
 * Static on purpose: an animated layer under backdrop-filter panels would repaint on every frame.
 */
export default function FrostBackdrop() {
  return (
    <div className="frost-bg" aria-hidden="true">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <filter id="fb-soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="38" /></filter>
          <filter id="fb-edge" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="3.5" /></filter>
          <linearGradient id="fb-a" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: "var(--orb-2)" }} />
            <stop offset=".55" style={{ stopColor: "var(--accent-2)" }} />
            <stop offset="1" style={{ stopColor: "var(--orb-1)" }} />
          </linearGradient>
          <linearGradient id="fb-b" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: "var(--accent)" }} />
            <stop offset=".6" style={{ stopColor: "var(--orb-1)" }} />
            <stop offset="1" style={{ stopColor: "var(--accent-2)" }} />
          </linearGradient>
          <linearGradient id="fb-c" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: "var(--orb-3)" }} />
            <stop offset="1" style={{ stopColor: "var(--accent)" }} />
          </linearGradient>
        </defs>
        {/* Soft colour bodies */}
        <g filter="url(#fb-soft)" fill="none" strokeLinecap="round">
          <path d="M-200 300 C 250 110, 620 540, 1010 360 S 1520 70, 1820 250" stroke="url(#fb-b)" strokeWidth="190" opacity=".85" />
          <path d="M-220 790 C 210 520, 540 990, 920 700 S 1510 420, 1860 640" stroke="url(#fb-a)" strokeWidth="250" opacity=".9" />
          <path d="M260 1140 C 500 840, 900 930, 1110 630 S 1420 290, 1720 110" stroke="url(#fb-c)" strokeWidth="150" opacity=".7" />
        </g>
        {/* Thin specular edges give the ribbons a little depth, like light catching a curved surface */}
        <g className="frost-edge" filter="url(#fb-edge)" fill="none" strokeLinecap="round">
          <path d="M-200 300 C 250 110, 620 540, 1010 360 S 1520 70, 1820 250" transform="translate(0 -88)" strokeWidth="3" />
          <path d="M-220 790 C 210 520, 540 990, 920 700 S 1510 420, 1860 640" transform="translate(0 -118)" strokeWidth="4" />
          <path d="M260 1140 C 500 840, 900 930, 1110 630 S 1420 290, 1720 110" transform="translate(-70 -10)" strokeWidth="2.5" />
        </g>
      </svg>
    </div>
  );
}
