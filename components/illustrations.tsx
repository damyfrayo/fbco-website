/**
 * Original single-line illustrations (bell + open Bible from the PCCG logo, and a dove).
 * Stroke uses currentColor - colour them with a text-* class, e.g. text-brand-300.
 */
type Props = { className?: string; strokeWidth?: number };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  vectorEffect: "non-scaling-stroke" as const,
};

export function BellLine({ className, strokeWidth = 2 }: Props) {
  return (
    <svg viewBox="0 0 220 260" className={className} aria-hidden {...base} strokeWidth={strokeWidth}>
      <path d="M110 12c-8 0-12 9-12 22l2 38c0 6 4 10 10 10s10-4 10-10l2-38c0-13-4-22-12-22z" />
      <path d="M92 84c8 3 28 3 36 0" />
      <path d="M98 88C70 94 66 132 64 170c-2 24-14 34-26 41h144c-12-7-24-17-26-41-2-38-6-76-34-82" />
      <path d="M30 212c50 16 110 16 160 0" />
      <path d="M78 120c-2 18-3 40-4 58" />
      <circle cx="110" cy="232" r="9" />
      <path d="M22 140c-12 22-12 46 0 64M200 140c12 22 12 46 0 64M8 128c-18 32-18 70 0 100M212 128c18 32 18 70 0 100" />
    </svg>
  );
}

export function BibleLine({ className, strokeWidth = 2 }: Props) {
  return (
    <svg viewBox="0 0 340 220" className={className} aria-hidden {...base} strokeWidth={strokeWidth}>
      <path d="M170 46C128 24 66 22 24 34v138c42-12 104-10 146 12" />
      <path d="M170 46c42-22 104-24 146-12v138c-42-12-104-10-146 12" />
      <path d="M170 46v138" />
      <path d="M10 182c50-14 116-10 160 14 44-24 110-28 160-14" />
      <path d="M44 66c34-8 76-6 106 6M44 88c34-8 76-6 106 6M44 110c34-8 76-6 106 6M44 132c34-8 76-6 106 6M44 154c30-6 60-4 84 4" />
      <path d="M190 72c30-12 72-14 106-6M190 94c30-12 72-14 106-6M190 116c30-12 72-14 106-6M212 140c24-8 54-10 84-4" />
      <path d="M176 190l4 26 6-9 7 11 2-30" />
    </svg>
  );
}

export function DoveLine({ className, strokeWidth = 2 }: Props) {
  return (
    <svg viewBox="0 0 340 220" className={className} aria-hidden {...base} strokeWidth={strokeWidth}>
      <path d="M78 136L36 122l14 22-24 18 50-6" />
      <path d="M76 156c40 22 112 22 150-10 10-9 14-22 20-32 6-10 18-14 28-10 6 2 8 6 9 10l18 6-18 4c-2 8-8 14-16 18" />
      <path d="M78 136c30-4 62-6 96-10" />
      <path d="M120 132C104 96 82 64 44 40c30 0 58 10 78 26-2-12 2-26 10-38 8 18 12 40 12 62 8-16 22-30 40-38-2 30-12 56-30 76" />
      <path d="M190 120c4-30 18-58 42-80 4 28-2 56-18 78" />
      <circle cx="268" cy="112" r="1.8" fill="currentColor" />
      <path d="M301 118c10 0 18 6 22 14M310 120c2-8 8-12 16-12-2 8-8 12-16 12zM314 128c8 0 14 4 16 10-8 0-14-4-16-10z" />
    </svg>
  );
}

export function GiveHandsLine({ className, strokeWidth = 2 }: Props) {
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden {...base} strokeWidth={strokeWidth}>
      <path d="M180 118c-10-22-48-24-48 6 0 22 30 38 48 52 18-14 48-30 48-52 0-30-38-28-48-6z" />
      <path d="M20 250c22-14 40-32 52-58 8-18 14-40 22-52 6-10 18-8 18 4l-4 40" />
      <path d="M108 182c-2-26 4-46 10-56 5-8 16-6 16 4l-4 54" />
      <path d="M130 184c0-18 4-32 10-38 5-5 13-2 13 6l-3 40" />
      <path d="M150 192c4-10 10-14 16-12 5 2 6 8 3 14l-12 26c-8 16-24 26-44 28" />
      <path d="M340 250c-22-14-40-32-52-58-8-18-14-40-22-52-6-10-18-8-18 4l4 40" />
      <path d="M252 182c2-26-4-46-10-56-5-8-16-6-16 4l4 54" />
      <path d="M230 184c0-18-4-32-10-38-5-5-13-2-13 6l3 40" />
      <path d="M210 192c-4-10-10-14-16-12-5 2-6 8-3 14l12 26c8 16 24 26 44 28" />
      <path d="M150 90l-10-14M180 80V62M210 90l10-14" />
    </svg>
  );
}
