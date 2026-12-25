import { getNoteDetails, isPentatonic } from '../../data/harmonicaData';
import type { BreathDirection, NoteEvent } from '../../types';

/**
 * Interactive Piano-to-Harmonica bridge showing the middle-octave C Major scale (Holes 4–7).
 * Helps kids see how every white key on a piano maps straight to a harmonica hole!
 * Credit: Developed by MULWA.
 */
interface PianoBridgeProps {
  activeNote: NoteEvent | null;
  highlightPentatonic?: boolean;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
}

const SCALE_KEYS: { hole: number; direction: BreathDirection; hasSharpAfter: boolean }[] = [
  { hole: 4, direction: 'blow', hasSharpAfter: true },  // C5
  { hole: 4, direction: 'draw', hasSharpAfter: true },  // D5
  { hole: 5, direction: 'blow', hasSharpAfter: false }, // E5
  { hole: 5, direction: 'draw', hasSharpAfter: true },  // F5
  { hole: 6, direction: 'blow', hasSharpAfter: true },  // G5
  { hole: 6, direction: 'draw', hasSharpAfter: true },  // A5
  { hole: 7, direction: 'draw', hasSharpAfter: false }, // B5
  { hole: 7, direction: 'blow', hasSharpAfter: false }, // C6
];

export function PianoBridge({
  activeNote,
  highlightPentatonic = false,
  onPlayNote,
}: PianoBridgeProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[var(--hw-ink-muted)]">
        <span>C Major Scale: Piano Keys ↔ Harmonica Holes 4–7</span>
        {highlightPentatonic && (
          <span className="text-[var(--hw-mint)]">Highlighted: Pentatonic (C D E G A)</span>
        )}
      </div>

      <div className="relative grid grid-cols-8 gap-1">
        {SCALE_KEYS.map((key, idx) => {
          const info = getNoteDetails(key.hole, key.direction);
          const isActive =
            activeNote?.hole === key.hole && activeNote?.direction === key.direction;
          const isPenta = highlightPentatonic && isPentatonic(info.label);

          return (
            <button
              key={`${idx}-${key.hole}-${key.direction}`}
              type="button"
              onClick={() => onPlayNote(key.hole, key.direction)}
              aria-label={`Piano key ${info.note}, Solfa ${info.solfa}, Harmonica Hole ${key.hole} ${key.direction === 'blow' ? 'Blow' : 'Draw'}`}
              className={`relative flex min-h-[118px] flex-col items-center justify-end border-2 px-1 pb-2.5 pt-8 text-center transition-colors ${
                isActive
                  ? 'border-[var(--hw-ink-outline)] bg-[var(--hw-sun)] text-[#1f2440]'
                  : isPenta
                    ? 'border-[var(--hw-mint)] bg-[var(--hw-sun-soft)] text-[var(--hw-ink)]'
                    : 'border-[var(--hw-ink-outline)] bg-[var(--hw-surface)] text-[var(--hw-ink)] hover:bg-[var(--hw-surface-alt)]'
              }`}
              style={{ borderRadius: '0 0 6px 6px' }}
            >
              {/* Small decorative black key notch between appropriate natural notes */}
              {key.hasSharpAfter && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-[7px] top-0 z-10 h-11 w-3 bg-[#1e2340]"
                  style={{ borderRadius: '0 0 3px 3px' }}
                />
              )}

              <span className="font-display text-sm font-bold leading-tight">
                {info.solfa}
              </span>
              <span className="font-mono-num text-xs font-bold leading-tight opacity-85">
                {info.note}
              </span>
              <span
                className="mt-1.5 border border-[var(--hw-ink-outline)] px-1.5 py-0.5 font-mono-num text-xs font-bold text-white"
                style={{
                  backgroundColor:
                    key.direction === 'blow' ? 'var(--hw-blow)' : 'var(--hw-draw)',
                  borderRadius: '12px',
                }}
              >
                {info.symbol}
                {info.hole}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
