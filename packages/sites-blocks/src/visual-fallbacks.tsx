import type { CSSProperties } from 'react';

type OrgArtProps = {
  seed: string;
  primaryHex: string;
  accentHex: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Haalari-inspired patch motif when no photo is available. */
export function OrgArtFallback({
  seed,
  primaryHex,
  accentHex,
  label,
  className = '',
  style,
}: OrgArtProps) {
  const h = hashSeed(seed);
  const rotate = (h % 24) - 12;
  const size = 48 + (h % 40);
  return (
    <div
      className={`hk-org-art relative overflow-hidden ${className}`}
      style={style}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${primaryHex} 0%, ${accentHex} 55%, #0b1220 100%)`,
        }}
      />
      <div
        className="absolute -left-8 -top-10 h-40 w-40 rounded-full opacity-40 blur-2xl"
        style={{ background: accentHex }}
      />
      <div
        className="absolute bottom-0 right-0 h-32 w-32 opacity-30"
        style={{
          background: `repeating-linear-gradient(-45deg, ${accentHex} 0 8px, transparent 8px 16px)`,
        }}
      />
      <OrgPatchShape
        primary={primaryHex}
        accent={accentHex}
        rotate={rotate}
        size={size}
        offsetX={(h % 30) - 15}
        offsetY={(h % 20) - 10}
      />
      {label ? (
        <span className="absolute bottom-3 left-3 rounded-md bg-black/35 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
          {label}
        </span>
      ) : null}
    </div>
  );
}

function OrgPatchShape({
  primary,
  accent,
  rotate,
  size,
  offsetX,
  offsetY,
}: {
  primary: string;
  accent: string;
  rotate: number;
  size: number;
  offsetX: number;
  offsetY: number;
}) {
  return (
    <div
      className="absolute left-1/2 top-1/2 border-4 border-white/70 shadow-lg"
      style={{
        width: size,
        height: size * 1.15,
        transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${rotate}deg)`,
        borderRadius: '22% 78% 65% 35% / 38% 32% 68% 62%',
        background: `linear-gradient(160deg, ${accent}, ${primary})`,
      }}
    />
  );
}
