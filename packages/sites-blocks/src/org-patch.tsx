type OrgPatchProps = {
  /** Text sewn around the rim (org name, school…). */
  ringText: string;
  /** Big centre text when there is no logo (initials). */
  centerText: string;
  logoSrc?: string;
  logoBackground?: string | null;
  fill: string;
  /** Outline + shadow colour. */
  ink: string;
  /** Embroidery colour for text and stitches (defaults to `ink`). */
  thread?: string;
  size?: number;
  className?: string;
  /** Unique per page — SVG path ids must not collide. */
  id: string;
};

/**
 * A round "haalarimerkki" (overall patch) with the ring text embroidered around it.
 * Pure SVG, so it renders identically in the editor and in static HTML.
 */
export function OrgPatch({
  ringText,
  centerText,
  logoSrc,
  logoBackground,
  fill,
  ink,
  thread = ink,
  size = 240,
  className = '',
  id,
}: OrgPatchProps) {
  const pathId = `hk-patch-ring-${id}`;
  // Repeat the text so it wraps the whole circle.
  const ring = `${ringText.toUpperCase()} ✦ `;
  // Whole repetitions only, stretched to the circumference with textLength.
  const repeated = ring.repeat(Math.max(1, Math.round(42 / ring.length)));

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={ringText}
    >
      <defs>
        <path id={pathId} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
      </defs>
      {/* hard shadow */}
      <circle cx="105" cy="105" r="94" fill={ink} />
      {/* outer merrow edge */}
      <circle cx="100" cy="100" r="94" fill={fill} stroke={ink} strokeWidth="4" />
      <circle
        cx="100"
        cy="100"
        r="88"
        fill="none"
        stroke={thread}
        strokeOpacity="0.6"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <text
        fill={thread}
        fontSize="13"
        fontWeight="800"
        letterSpacing="2.2"
        style={{ fontFamily: 'var(--hk-font-display)' }}
      >
        <textPath href={`#${pathId}`} textLength="460" lengthAdjust="spacing">
          {repeated}
        </textPath>
      </text>
      {/* centre disc */}
      <circle cx="100" cy="100" r="58" fill={logoBackground ?? fill} stroke={ink} strokeWidth="3" />
      <circle
        cx="100"
        cy="100"
        r="52"
        fill="none"
        stroke={logoBackground ? ink : thread}
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      {logoSrc ? (
        <image
          href={logoSrc}
          x="62"
          y="62"
          width="76"
          height="76"
          preserveAspectRatio="xMidYMid meet"
          clipPath="circle(38px at 38px 38px)"
        />
      ) : (
        <text
          x="100"
          y="100"
          textAnchor="middle"
          dominantBaseline="central"
          fill={thread}
          fontSize={centerText.length > 2 ? 30 : 46}
          fontWeight="800"
          style={{ fontFamily: 'var(--hk-font-display)' }}
        >
          {centerText}
        </text>
      )}
    </svg>
  );
}
