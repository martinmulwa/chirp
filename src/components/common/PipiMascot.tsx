// Developed by MULWA
import type { MascotMood, OutfitId } from '../../types';

interface PipiMascotProps {
  mood?: MascotMood;
  outfit?: OutfitId;
  size?: number;
  className?: string;
}

/**
 * Chirp — minimalist Japanese kawaii chibi songbird mascot
 * with a plump mochi-round yellow silhouette, double-lobe sky-blue tuft,
 * glossy dark-navy dot eyes, soft pink blush cheeks, tiny orange beak & feet,
 * clean silver pocket harmonica, and unlockable outfits.
 */
export function PipiMascot({
  mood = 'happy',
  outfit = 'none',
  size = 96,
  className = '',
}: PipiMascotProps) {
  const isCelebrating = mood === 'celebrating';
  const isWaving = mood === 'waving';
  const isListening = mood === 'listening';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${isCelebrating ? 'animate-hw-float' : ''} ${className}`}
      role="img"
      aria-label={`Chirp bird mascot feeling ${mood}`}
    >
      {/* Cute tiny rounded orange feet */}
      <ellipse cx="44" cy="104" rx="8" ry="4.6" fill="#ff9f43" stroke="#24283e" strokeWidth="3.2" transform="rotate(-14 44 104)" />
      <ellipse cx="76" cy="104" rx="8" ry="4.6" fill="#ff9f43" stroke="#24283e" strokeWidth="3.2" transform="rotate(14 76 104)" />

      {/* Minimalist rounded double-lobe sky-blue tuft */}
      <path
        d="M52 29 C46 13 59 6 65 18 C70 11 80 17 72 29 Z"
        fill="#74c7ff"
        stroke="#24283e"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Waving left wing (when waving or celebrating) */}
      <g className={isWaving || isCelebrating ? 'animate-hw-wave' : ''}>
        <path
          d={
            isWaving || isCelebrating
              ? 'M29 67 C12 46 10 66 25 80 Z'
              : 'M29 66 C18 71 19 84 32 82'
          }
          fill="#ffe066"
          stroke="#24283e"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Right wing (waving gently on celebrate/happy) */}
      <path
        d={
          isCelebrating
            ? 'M91 67 C108 46 110 66 95 80 Z'
            : 'M91 66 C102 71 101 84 88 82'
        }
        fill="#ffe066"
        stroke="#24283e"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Plump mochi-round kawaii yellow songbird body */}
      <path
        d="M60 27 C34 27 20 48 20 71 C20 93 36 104 60 104 C84 104 100 93 100 71 C100 48 86 27 60 27 Z"
        fill="#ffe066"
        stroke="#24283e"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Gentle inner wing line for clean flat charm */}
      {!isWaving && !isCelebrating && (
        <>
          <path d="M29 66 C41 64 46 73 39 81" stroke="#24283e" strokeWidth="3.6" strokeLinecap="round" fill="#ffe066" />
          <path d="M91 66 C79 64 74 73 81 81" stroke="#24283e" strokeWidth="3.6" strokeLinecap="round" fill="#ffe066" />
        </>
      )}

      {/* Glossy minimalist kawaii dot eyes or joyful crescents */}
      {isCelebrating ? (
        <>
          <path d="M39 58 Q45 50 51 58" stroke="#24283e" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M69 58 Q75 50 81 58" stroke="#24283e" strokeWidth="4" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="44" cy="57" r={isListening ? '6' : '5.2'} fill="#24283e" />
          <circle cx="45.8" cy="55" r="1.8" fill="#ffffff" />
          <circle cx="76" cy="57" r={isListening ? '6' : '5.2'} fill="#24283e" />
          <circle cx="77.8" cy="55" r="1.8" fill="#ffffff" />
        </>
      )}

      {/* Soft rosy oval blush cheeks */}
      <ellipse cx="34" cy="67.5" rx="8.2" ry="4.6" fill="#ff99ac" opacity="0.88" />
      <ellipse cx="86" cy="67.5" rx="8.2" ry="4.6" fill="#ff99ac" opacity="0.88" />

      {/* Tiny sweet oval orange beak */}
      <path
        d="M52 63.5 Q60 56.5 68 63.5 Q60 74.5 52 63.5 Z"
        fill="#ff9f43"
        stroke="#24283e"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M54.5 64.2 Q60 67.8 65.5 64.2"
        stroke="#24283e"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Minimalist silver pocket harmonica held on belly */}
      <rect
        x="43"
        y="76"
        width="34"
        height="13"
        rx="3.5"
        fill="#edf4fa"
        stroke="#24283e"
        strokeWidth="3.2"
      />
      <rect x="48" y="83" width="3.5" height="3.5" rx="0.8" fill="#24283e" />
      <rect x="53.8" y="83" width="3.5" height="3.5" rx="0.8" fill="#24283e" />
      <rect x="59.6" y="83" width="3.5" height="3.5" rx="0.8" fill="#24283e" />
      <rect x="65.4" y="83" width="3.5" height="3.5" rx="0.8" fill="#24283e" />

      {/* Unlockable minimal kawaii outfits */}
      {outfit === 'bow-tie' && (
        <g>
          <path d="M49 71 L60 75 L49 79 Z" fill="#ff8fa3" stroke="#24283e" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M71 71 L60 75 L71 79 Z" fill="#ff8fa3" stroke="#24283e" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="60" cy="75" r="3" fill="#ffe066" stroke="#24283e" strokeWidth="2.2" />
        </g>
      )}

      {outfit === 'flower-garland' && (
        <g>
          <circle cx="43" cy="31" r="6" fill="#ff99ac" stroke="#24283e" strokeWidth="2.4" />
          <circle cx="43" cy="31" r="2.2" fill="#fff6cc" />
          <circle cx="60" cy="27" r="6.5" fill="#ffd43b" stroke="#24283e" strokeWidth="2.4" />
          <circle cx="60" cy="27" r="2.2" fill="#ffffff" />
          <circle cx="77" cy="31" r="6" fill="#74c7ff" stroke="#24283e" strokeWidth="2.4" />
          <circle cx="77" cy="31" r="2.2" fill="#fff6cc" />
        </g>
      )}

      {outfit === 'captain-hat' && (
        <g>
          <path
            d="M38 30 L45 14 L75 14 L82 30 Z"
            fill="#2b304d"
            stroke="#24283e"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect x="35" y="27" width="50" height="6.5" rx="3.2" fill="#ffffff" stroke="#24283e" strokeWidth="2.6" />
          <circle cx="60" cy="21" r="3.4" fill="#ffe066" />
        </g>
      )}

      {outfit === 'studio-headphones' && (
        <g>
          <path d="M22 57 C22 18 98 18 98 57" stroke="#c0a6ff" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M22 57 C22 18 98 18 98 57" stroke="#24283e" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.25" />
          <rect x="13" y="47" width="13" height="22" rx="6.5" fill="#ff99ac" stroke="#24283e" strokeWidth="3" />
          <rect x="94" y="47" width="13" height="22" rx="6.5" fill="#ff99ac" stroke="#24283e" strokeWidth="3" />
        </g>
      )}

      {outfit === 'star-crown' && (
        <path
          d="M72 30 L76 14 L84 22 L91 12 L94 28 Z"
          fill="#ffd43b"
          stroke="#24283e"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}

      {/* Minimal kawaii sparkles & motion lines */}
      {(isWaving || isCelebrating) && (
        <>
          <path d="M10 66 Q7 71 10 76" stroke="#24283e" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M110 66 Q113 71 110 76" stroke="#24283e" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </>
      )}
      {isCelebrating && (
        <>
          <circle cx="15" cy="28" r="3.4" fill="#74c7ff" />
          <circle cx="105" cy="30" r="3.4" fill="#ff99ac" />
          <circle cx="23" cy="18" r="2.2" fill="#ffe066" />
        </>
      )}
    </svg>
  );
}
