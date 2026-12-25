import { ArrowDown, ArrowUp } from 'lucide-react';
import {
  HARMONICA_HOLES,
  KEYBOARD_HOLE_KEYS,
  getNoteDetails,
  isPentatonic,
} from '../../data/harmonicaData';
import type {
  BreathDirection,
  FinishId,
  HarmonicaVisualMode,
  NoteEvent,
} from '../../types';

export type HarmonicaLayoutMode = 'auto' | 'five-plus-five' | 'ten';

interface Harmonica2DProps {
  visualMode: HarmonicaVisualMode;
  finishId?: FinishId;
  activeNote: NoteEvent | null;
  highlightNotes?: NoteEvent[];
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  compact?: boolean;
  showKeyboardHints?: boolean;
  pentatonicOnly?: boolean;
  layoutMode?: HarmonicaLayoutMode;
}

/**
 * Brilliant-inspired Interactive Note Matrix (pure typographic key grid).
 * Zero harmonica drawings, no metallic covers, no wood comb, no brass reed illustrations.
 * - Mobile (< 768px): automatic **5 + 5** pocket layout (Channels 1–5 over Channels 6–10).
 * - Desktop (>= 768px): clean 10-column matrix or optional 5 + 5 layout.
 * Credit: Developed by MULWA.
 */
export function Harmonica2D({
  visualMode,
  activeNote,
  highlightNotes = [],
  onPlayNote,
  compact = false,
  showKeyboardHints = true,
  pentatonicOnly = false,
  layoutMode = 'auto',
}: Harmonica2DProps) {
  const isHighlighted = (hole: number, direction: BreathDirection) =>
    highlightNotes.some((n) => n.hole === hole && n.direction === direction);

  const isActive = (hole: number, direction: BreathDirection) =>
    activeNote?.hole === hole && activeNote?.direction === direction;

  const getDisplayText = (
    hole: number,
    noteLabel: string,
    solfa: string,
    direction: BreathDirection,
  ) => {
    if (visualMode === 'holes') return direction === 'blow' ? `+${hole}` : `-${hole}`;
    if (visualMode === 'notes') return noteLabel;
    if (visualMode === 'solfa') return solfa;
    return `${hole}`;
  };

  const renderBank = (
    holes: typeof HARMONICA_HOLES,
    offsetIdx: number,
    colsClass: string,
    bankLabel?: string,
  ) => (
    <div
      className="rounded-[18px] border-[1.5px] border-[var(--hw-border)] p-2.5 sm:p-3.5"
      style={{ backgroundColor: 'var(--hw-surface)' }}
    >
      {bankLabel && (
        <div className="mb-2 flex items-center justify-between font-display text-xs font-bold text-[var(--hw-ink-muted)]">
          <span>{bankLabel}</span>
        </div>
      )}

      {/* Top Row: Blow (Exhale ↑) */}
      <div className={`grid gap-1.5 ${colsClass}`}>
        {holes.map((info) => {
          const details = getNoteDetails(info.hole, 'blow');
          const active = isActive(info.hole, 'blow');
          const target = isHighlighted(info.hole, 'blow');
          const pentaDim = pentatonicOnly && !isPentatonic(info.blowLabel);
          const display = getDisplayText(info.hole, info.blowLabel, details.solfa, 'blow');

          return (
            <button
              key={`blow-${info.hole}`}
              type="button"
              onClick={() => onPlayNote(info.hole, 'blow')}
              aria-label={`Hole ${info.hole} Blow, note ${info.blowNote}, ${details.solfa}`}
              className={`group flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-[12px] border-[1.5px] transition-[transform,background-color,border-color] duration-100 ${
                compact ? 'min-h-[44px] py-1' : 'min-h-[58px] py-1.5'
              } ${active ? 'scale-[0.95]' : 'hover:border-[var(--hw-blow)]'} ${
                pentaDim ? 'opacity-30' : ''
              }`}
              style={{
                backgroundColor: active
                  ? 'var(--hw-blow)'
                  : target
                    ? 'var(--hw-sun-soft)'
                    : 'var(--hw-blow-soft)',
                borderColor: active
                  ? 'var(--hw-blow)'
                  : target
                    ? 'var(--hw-sun)'
                    : 'transparent',
                color: active
                  ? '#ffffff'
                  : target
                    ? 'var(--hw-sun-ink)'
                    : 'var(--hw-blow-ink)',
                boxShadow:
                  target && !active ? 'inset 0 0 0 1px var(--hw-sun)' : undefined,
              }}
            >
              <ArrowUp
                className={`h-3 w-3 shrink-0 ${active ? 'animate-hw-air-up' : 'opacity-70'}`}
                aria-hidden="true"
              />
              <span className="font-mono-num text-sm font-bold leading-tight">
                {display}
              </span>
              {!compact && (
                <span className="font-mono-num text-xs leading-none opacity-75">
                  {visualMode === 'solfa' ? `+${info.hole}` : info.blowNote}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Clean Typographic Channel Index Divider */}
      <div
        className={`my-1.5 grid gap-1.5 border-y border-[var(--hw-border)] py-1 text-center ${colsClass}`}
      >
        {holes.map((info, idx) => {
          const blowActive = isActive(info.hole, 'blow');
          const drawActive = isActive(info.hole, 'draw');
          return (
            <div
              key={`idx-${info.hole}`}
              className="flex min-w-0 flex-col items-center justify-center leading-tight"
            >
              <span
                className="font-mono-num text-xs font-bold"
                style={{
                  color: blowActive
                    ? 'var(--hw-blow)'
                    : drawActive
                      ? 'var(--hw-draw)'
                      : 'var(--hw-ink-muted)',
                }}
              >
                {info.hole}
              </span>
              {showKeyboardHints && !compact && (
                <span
                  className="hidden font-mono-num text-xs text-[var(--hw-ink-muted)]/60 lg:inline"
                  title={`Key ${KEYBOARD_HOLE_KEYS[offsetIdx + idx]} = Blow`}
                >
                  {KEYBOARD_HOLE_KEYS[offsetIdx + idx]}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Row: Draw (Inhale ↓) */}
      <div className={`grid gap-1.5 ${colsClass}`}>
        {holes.map((info) => {
          const details = getNoteDetails(info.hole, 'draw');
          const active = isActive(info.hole, 'draw');
          const target = isHighlighted(info.hole, 'draw');
          const pentaDim = pentatonicOnly && !isPentatonic(info.drawLabel);
          const display = getDisplayText(info.hole, info.drawLabel, details.solfa, 'draw');

          return (
            <button
              key={`draw-${info.hole}`}
              type="button"
              onClick={() => onPlayNote(info.hole, 'draw')}
              aria-label={`Hole ${info.hole} Draw, note ${info.drawNote}, ${details.solfa}`}
              className={`group flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-[12px] border-[1.5px] transition-[transform,background-color,border-color] duration-100 ${
                compact ? 'min-h-[44px] py-1' : 'min-h-[58px] py-1.5'
              } ${active ? 'scale-[0.95]' : 'hover:border-[var(--hw-draw)]'} ${
                pentaDim ? 'opacity-30' : ''
              }`}
              style={{
                backgroundColor: active
                  ? 'var(--hw-draw)'
                  : target
                    ? 'var(--hw-sun-soft)'
                    : 'var(--hw-draw-soft)',
                borderColor: active
                  ? 'var(--hw-draw)'
                  : target
                    ? 'var(--hw-sun)'
                    : 'transparent',
                color: active
                  ? '#ffffff'
                  : target
                    ? 'var(--hw-sun-ink)'
                    : 'var(--hw-draw-ink)',
                boxShadow:
                  target && !active ? 'inset 0 0 0 1px var(--hw-sun)' : undefined,
              }}
            >
              <span className="font-mono-num text-sm font-bold leading-tight">
                {display}
              </span>
              {!compact && (
                <span className="font-mono-num text-xs leading-none opacity-75">
                  {visualMode === 'solfa' ? `-${info.hole}` : info.drawNote}
                </span>
              )}
              <ArrowDown
                className={`h-3 w-3 shrink-0 ${active ? 'animate-hw-air-down' : 'opacity-70'}`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );

  const showTen = layoutMode === 'ten';
  const showFiveAlways = layoutMode === 'five-plus-five';

  return (
    <div className="min-w-0 w-full" data-testid="harmonica-keypad">
      {/* Quiet unboxed legend */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-display text-xs font-bold text-[var(--hw-ink-muted)]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[var(--hw-blow-ink)]">
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Blow (out)</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--hw-draw-ink)]">
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Draw (in)</span>
          </span>
          {pentatonicOnly && (
            <span className="font-semibold text-[var(--hw-green-ink)]">
              Pentatonic · C D E G A
            </span>
          )}
        </div>
        {showKeyboardHints && (
          <span className="hidden lg:inline">
            Keys 1–0 Blow · Shift + 1–0 Draw
          </span>
        )}
      </div>

      {showFiveAlways ? (
        <div className="space-y-2.5" data-testid="harmonica-layout-5plus5">
          {renderBank(HARMONICA_HOLES.slice(0, 5), 0, 'grid-cols-5', 'Holes 1–5 · Low & Mid')}
          {renderBank(HARMONICA_HOLES.slice(5, 10), 5, 'grid-cols-5', 'Holes 6–10 · Mid & High')}
        </div>
      ) : showTen ? (
        <div data-testid="harmonica-layout-10">
          {renderBank(HARMONICA_HOLES, 0, 'grid-cols-10', 'Key of C · 10-Hole Diatonic Note Matrix')}
        </div>
      ) : (
        <>
          <div className="hidden md:block" data-testid="harmonica-layout-10">
            {renderBank(HARMONICA_HOLES, 0, 'grid-cols-10', 'Key of C · 10-Hole Diatonic Note Matrix')}
          </div>
          <div className="space-y-2.5 md:hidden" data-testid="harmonica-layout-5plus5">
            {renderBank(HARMONICA_HOLES.slice(0, 5), 0, 'grid-cols-5', 'Holes 1–5 · Low & Mid')}
            {renderBank(HARMONICA_HOLES.slice(5, 10), 5, 'grid-cols-5', 'Holes 6–10 · Mid & High')}
          </div>
        </>
      )}
    </div>
  );
}
