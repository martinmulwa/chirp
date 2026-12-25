import { ArrowDown, ArrowUp } from 'lucide-react';
import { getNoteDetails } from '../../data/harmonicaData';
import type {
  BreathDirection,
  FinishId,
  HarmonicaVisualMode,
  NoteEvent,
  WorldId,
} from '../../types';
import { ScribbleSparkle } from '../common/KawaiiDoodles';
import { Harmonica2D, type HarmonicaLayoutMode } from './Harmonica2D';

interface HarmonicaStageProps {
  finishId: FinishId;
  worldId?: WorldId;
  darkMode?: boolean;
  simple2DMode?: boolean;
  reducedMotion?: boolean;
  activeNote: NoteEvent | null;
  highlightNotes?: NoteEvent[];
  exploded: number;
  onExplodedChange: (val: number) => void;
  visualMode: HarmonicaVisualMode;
  onVisualModeChange: (mode: HarmonicaVisualMode) => void;
  selectedDirection?: BreathDirection;
  onDirectionChange?: (dir: BreathDirection) => void;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  heightClass?: string;
  showExplodeControl?: boolean;
  showWorldHint?: string;
  pentatonicOnly?: boolean;
  defaultCutawayOpen?: boolean;
  defaultLayout?: HarmonicaLayoutMode;
}

/**
 * Minimalist Sound Stage — zero layers, zero sliders, zero harmonica control toggles.
 * Displays a quiet live note + frequency readout directly above the Note Matrix
 * (automatic 5 + 5 on mobile, crisp 10-column matrix on desktop).
 * Credit: Developed by MULWA.
 */
export function HarmonicaStage({
  finishId,
  activeNote,
  highlightNotes = [],
  visualMode,
  onPlayNote,
  pentatonicOnly = false,
  defaultLayout = 'auto',
}: HarmonicaStageProps) {
  const lastDetails = activeNote
    ? getNoteDetails(activeNote.hole, activeNote.direction)
    : null;

  return (
    <div className="min-w-0 w-full space-y-2.5" data-testid="harmonica-stage">
      {/* Quiet unboxed live pitch readout (zero control toggles, zero layers, zero sliders) */}
      <div className="flex min-h-[28px] items-center gap-2 px-1 text-sm">
        {lastDetails ? (
          <span
            className="inline-flex items-center gap-1.5 font-display text-sm font-bold"
            data-testid="last-played-note"
            style={{
              color:
                lastDetails.direction === 'blow'
                  ? 'var(--hw-blow-ink)'
                  : 'var(--hw-draw-ink)',
            }}
          >
            {lastDetails.direction === 'blow' ? (
              <ArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              Hole {lastDetails.hole} {lastDetails.direction === 'blow' ? 'Blow' : 'Draw'} ·{' '}
              {lastDetails.note} ({lastDetails.solfa})
            </span>
            <span className="font-mono-num text-xs font-medium text-[var(--hw-ink-muted)]">
              · {Math.round(lastDetails.freq)} Hz
            </span>
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[var(--hw-ink-muted)]"
            data-testid="last-played-note"
          >
            <ScribbleSparkle size={16} color="#ffb703" />
            <span>Tap any note below to play!</span>
          </span>
        )}
      </div>

      <Harmonica2D
        visualMode={visualMode}
        finishId={finishId}
        activeNote={activeNote}
        highlightNotes={highlightNotes}
        onPlayNote={onPlayNote}
        pentatonicOnly={pentatonicOnly}
        layoutMode={defaultLayout}
      />
    </div>
  );
}
