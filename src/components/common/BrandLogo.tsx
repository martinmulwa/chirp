// Developed by MULWA
/**
 * Chirp BrandLogo featuring our minimalist Japanese kawaii chibi songbird mascot
 * with a plump mochi silhouette, soft sky-blue tuft, glossy dot eyes, rosy cheeks,
 * tiny orange beak, and bold wordmark.
 */
interface BrandLogoProps {
  onClick?: () => void;
  compact?: boolean;
  size?: 'sm' | 'md';
}

export function BrandLogo({ onClick, compact = false, size = 'md' }: BrandLogoProps) {
  const iconCls =
    size === 'sm'
      ? 'h-8 w-8 shrink-0 transition-transform duration-150 group-hover:-rotate-6 group-hover:scale-105'
      : 'h-9 w-9 shrink-0 transition-transform duration-150 group-hover:-rotate-6 group-hover:scale-105 sm:h-[40px] sm:w-[40px]';
  const textCls =
    size === 'sm'
      ? 'font-display text-[19px] font-bold leading-none tracking-[-0.02em] text-[var(--hw-ink)]'
      : 'font-display text-[21px] font-bold leading-none tracking-[-0.02em] text-[var(--hw-ink)] sm:text-[23px]';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-left focus-visible:outline-none"
      aria-label="Chirp Home"
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconCls}
        aria-hidden="true"
      >
        {/* Minimalist double-lobe sky-blue feather tuft */}
        <path
          d="M21 14 C18.8 8.5 23.6 5.2 26.2 9.4 C28.2 7.2 31.8 9.2 29.2 13.6 Z"
          fill="#74c7ff"
          stroke="var(--hw-ink-outline)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Plump mochi-round kawaii songbird body */}
        <path
          d="M24 12.8 C14 12.8 8.2 21.6 8.2 30.8 C8.2 39.2 14.8 43 24 43 C33.2 43 39.8 39.2 39.8 30.8 C39.8 21.6 34 12.8 24 12.8 Z"
          fill="#ffe066"
          stroke="var(--hw-ink-outline)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Glossy minimal dark-navy kawaii dot eyes */}
        <circle cx="17.2" cy="26.5" r="2.5" fill="#24283e" />
        <circle cx="18" cy="25.6" r="0.8" fill="#ffffff" />
        <circle cx="30.8" cy="26.5" r="2.5" fill="#24283e" />
        <circle cx="31.6" cy="25.6" r="0.8" fill="#ffffff" />

        {/* Soft rosy oval blush cheeks */}
        <ellipse cx="13.8" cy="31" rx="3.4" ry="2" fill="#ff99ac" opacity="0.85" />
        <ellipse cx="34.2" cy="31" rx="3.4" ry="2" fill="#ff99ac" opacity="0.85" />

        {/* Tiny sweet orange beak */}
        <ellipse
          cx="24"
          cy="29.4"
          rx="3.4"
          ry="2.6"
          fill="#ff9f43"
          stroke="#24283e"
          strokeWidth="2"
        />
        <path
          d="M21.8 29.8 Q24 31.3 26.2 29.8"
          stroke="#24283e"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      {!compact && (
        <span className={textCls}>
          Ch<span className="text-[var(--hw-blow)]">i</span>rp
        </span>
      )}
    </button>
  );
}
