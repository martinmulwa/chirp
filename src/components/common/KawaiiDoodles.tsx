/**
 * Lightweight inline SVG Japanese kawaii chibi doodles & hand-drawn sketchbook scribbles.
 * Minimalist line art + joyful pastel accents, dark-mode safe, zero harmonica hardware drawings.
 * Credit: Developed by MULWA.
 */

export function ScribbleSparkle({
  color = '#ffb703',
  size = 20,
  className = '',
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 2.5 C12.4 8.2 15.8 11.6 21.5 12 C15.8 12.4 12.4 15.8 12 21.5 C11.6 15.8 8.2 12.4 2.5 12 C8.2 11.6 11.6 8.2 12 2.5 Z"
        fill={color}
        stroke="var(--hw-doodle-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ScribbleLoop({
  color = '#ff6fa3',
  width = 58,
  className = '',
}: {
  color?: string;
  width?: number;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height={Math.round(width * 0.34)}
      viewBox="0 0 64 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M2 15 C10 15 14 4 19 8 C23 11 16 19 22 17 C29 15 32 4 38 7 C43 10 36 19 44 16 C51 13 56 8 62 11"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ScribbleWaveUnderline({
  color = '#ffb703',
  width = 96,
  className = '',
}: {
  color?: string;
  width?: number;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height="10"
      viewBox="0 0 100 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M2 6 Q14 1.5 26 6 T50 6 T74 6 T98 5.5"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ScribbleHeart({
  color = '#ff6fa3',
  size = 18,
  className = '',
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 20 C12 20 3.5 14.5 3.5 8.5 C3.5 5.6 5.8 3.6 8.3 3.6 C10 3.6 11.4 4.6 12 6 C12.6 4.6 14 3.6 15.7 3.6 C18.2 3.6 20.5 5.6 20.5 8.5 C20.5 14.5 12 20 12 20 Z"
        fill={color}
        stroke="var(--hw-doodle-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KawaiiNoteBuddy({
  color = '#ff6fa3',
  size = 38,
  className = '',
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d="M18 33 L18 11 L38 7 L38 29" stroke="var(--hw-doodle-ink)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 17 L38 13" stroke="var(--hw-doodle-ink)" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="14" cy="34" rx="7" ry="5.8" fill={color} stroke="var(--hw-doodle-ink)" strokeWidth="2.4" />
      <ellipse cx="34" cy="30" rx="7" ry="5.8" fill={color} stroke="var(--hw-doodle-ink)" strokeWidth="2.4" />
      <circle cx="12" cy="33.5" r="1.2" fill="#24283e" />
      <circle cx="16" cy="33.5" r="1.2" fill="#24283e" />
      <circle cx="32" cy="29.5" r="1.2" fill="#24283e" />
      <circle cx="36" cy="29.5" r="1.2" fill="#24283e" />
    </svg>
  );
}

export function KawaiiStarSticker({
  color = '#ffb703',
  size = 32,
  className = '',
}: {
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M20 3 L24.8 14.2 L37 15.2 L27.6 23.2 L30.6 35 L20 28.6 L9.4 35 L12.4 23.2 L3 15.2 L15.2 14.2 Z"
        fill={color}
        stroke="var(--hw-doodle-ink)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="19.5" r="1.4" fill="#24283e" />
      <circle cx="24" cy="19.5" r="1.4" fill="#24283e" />
      <ellipse cx="13" cy="22" rx="1.8" ry="1" fill="#ff7aa2" />
      <ellipse cx="27" cy="22" rx="1.8" ry="1" fill="#ff7aa2" />
      <path d="M17.5 22.8 Q20 25 22.5 22.8" stroke="#24283e" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function KawaiiSakuraFlower({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="20" cy="10" r="7" fill="#ffc2d8" stroke="var(--hw-doodle-ink)" strokeWidth="2" />
      <circle cx="29.5" cy="17" r="7" fill="#ffc2d8" stroke="var(--hw-doodle-ink)" strokeWidth="2" />
      <circle cx="26" cy="28.5" r="7" fill="#ffc2d8" stroke="var(--hw-doodle-ink)" strokeWidth="2" />
      <circle cx="14" cy="28.5" r="7" fill="#ffc2d8" stroke="var(--hw-doodle-ink)" strokeWidth="2" />
      <circle cx="10.5" cy="17" r="7" fill="#ffc2d8" stroke="var(--hw-doodle-ink)" strokeWidth="2" />
      <circle cx="20" cy="20" r="5" fill="#ffb703" stroke="var(--hw-doodle-ink)" strokeWidth="1.9" />
    </svg>
  );
}

export function KawaiiCloudSmile({ size = 50, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.66)}
      viewBox="0 0 64 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M16 36 H48 C55 36 60 31 60 25 C60 19 55 15 49 15 C48 8 42 4 35 4 C29 4 24 8 22 13 C20 12 18 12 16 12 C9 12 4 17 4 24 C4 31 9 36 16 36 Z"
        fill="#ffe6f1"
        stroke="var(--hw-doodle-ink)"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="23" r="2" fill="#24283e" />
      <circle cx="39" cy="23" r="2" fill="#24283e" />
      <ellipse cx="20" cy="26.5" rx="3" ry="1.8" fill="#ff8fb6" />
      <ellipse cx="44" cy="26.5" rx="3" ry="1.8" fill="#ff8fb6" />
      <path d="M28.5 26 Q32 29.5 35.5 26" stroke="#24283e" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ChibiMochiBuddy({
  color = '#ffd43b',
  accent = '#4ec3f7',
  size = 54,
  className = '',
}: {
  color?: string;
  accent?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Minimalist double-lobe sky-blue tuft */}
      <path
        d="M28 16 C25 8.5 32 4.5 35.5 10.5 C38.5 7.5 43.5 10.5 39.5 16 Z"
        fill={accent}
        stroke="var(--hw-doodle-ink)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tiny rounded orange feet */}
      <ellipse cx="23" cy="54" rx="4.6" ry="2.6" fill="#ff9f43" stroke="var(--hw-doodle-ink)" strokeWidth="2" transform="rotate(-12 23 54)" />
      <ellipse cx="41" cy="54" rx="4.6" ry="2.6" fill="#ff9f43" stroke="var(--hw-doodle-ink)" strokeWidth="2" transform="rotate(12 41 54)" />
      {/* Plump mochi-round yellow songbird body */}
      <path
        d="M32 14.5 C18 14.5 10.5 26 10.5 38.5 C10.5 49.5 19.2 54.5 32 54.5 C44.8 54.5 53.5 49.5 53.5 38.5 C53.5 26 46 14.5 32 14.5 Z"
        fill={color}
        stroke="var(--hw-doodle-ink)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Glossy minimal dark-navy dot eyes */}
      <circle cx="24" cy="34" r="3" fill="#24283e" />
      <circle cx="25" cy="33" r="1" fill="#ffffff" />
      <circle cx="40" cy="34" r="3" fill="#24283e" />
      <circle cx="41" cy="33" r="1" fill="#ffffff" />
      {/* Soft rosy blush cheeks */}
      <ellipse cx="18.2" cy="40" rx="4.4" ry="2.5" fill="#ff99ac" opacity="0.88" />
      <ellipse cx="45.8" cy="40" rx="4.4" ry="2.5" fill="#ff99ac" opacity="0.88" />
      {/* Tiny sweet oval orange beak */}
      <ellipse cx="32" cy="37.8" rx="4.2" ry="3.2" fill="#ff9f43" stroke="#24283e" strokeWidth="2" />
      <path d="M29.4 38.2 Q32 40 34.6 38.2" stroke="#24283e" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function KawaiiRainbowArch({ size = 56, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.58)}
      viewBox="0 0 68 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d="M8 34 A26 26 0 0 1 60 34" stroke="#ff6fa3" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M14 34 A20 20 0 0 1 54 34" stroke="#ffb703" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M20 34 A14 14 0 0 1 48 34" stroke="#10b981" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M26 34 A8 8 0 0 1 42 34" stroke="#2f80ed" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="10" cy="34" r="5" fill="#fff6d9" stroke="var(--hw-doodle-ink)" strokeWidth="2" />
      <circle cx="58" cy="34" r="5" fill="#ffe6f1" stroke="var(--hw-doodle-ink)" strokeWidth="2" />
    </svg>
  );
}

export function KawaiiSunSmile({ size = 34, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <g stroke="#ff8a4c" strokeWidth="2.8" strokeLinecap="round">
        <line x1="22" y1="3" x2="22" y2="7" />
        <line x1="22" y1="37" x2="22" y2="41" />
        <line x1="3" y1="22" x2="7" y2="22" />
        <line x1="37" y1="22" x2="41" y2="22" />
        <line x1="8.5" y1="8.5" x2="11.5" y2="11.5" />
        <line x1="32.5" y1="32.5" x2="35.5" y2="35.5" />
        <line x1="35.5" y1="8.5" x2="32.5" y2="11.5" />
        <line x1="11.5" y1="32.5" x2="8.5" y2="35.5" />
      </g>
      <circle cx="22" cy="22" r="11" fill="#ffb703" stroke="var(--hw-doodle-ink)" strokeWidth="2.2" />
      <circle cx="18" cy="21" r="1.4" fill="#24283e" />
      <circle cx="26" cy="21" r="1.4" fill="#24283e" />
      <path d="M18.5 24.5 Q22 28 25.5 24.5" stroke="#24283e" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
