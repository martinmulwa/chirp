import { getNoteDetails } from '../../data/harmonicaData';
import type { BreathDirection, NoteEvent } from '../../types';

/**
 * Responsive multi-line SVG Treble Clef Musical Staff connected to 10-hole C harmonica data.
 * Zero horizontal scrollbars: wraps longer melodies neatly into readable rows on all widths.
 * Credit: Developed by MULWA.
 */
interface MusicalStaffProps {
  notes: NoteEvent[];
  activeIndex?: number;
  highlightNote?: NoteEvent | null;
  hideLabels?: boolean;
  showSolfa?: boolean;
  compact?: boolean;
  onNoteClick?: (hole: number, direction: BreathDirection) => void;
  title?: string;
}

const LINE_GAP = 12;
const STAFF_TOP_Y = 48; // F5 line (step 10)
const STEP_Y = (staffStep: number) => {
  const displayStep = staffStep >= 15 ? staffStep - 7 : staffStep;
  return STAFF_TOP_Y + 4 * LINE_GAP - (displayStep - 2) * (LINE_GAP / 2);
};

export function MusicalStaff({
  notes,
  activeIndex = -1,
  highlightNote = null,
  hideLabels = false,
  showSolfa = true,
  compact = false,
  onNoteClick,
  title = 'Musical Staff (Treble Clef)',
}: MusicalStaffProps) {
  const notesPerRow = compact ? 6 : 8;
  const rows: { note: NoteEvent; originalIdx: number }[][] = [];
  if (notes.length === 0) {
    rows.push([]);
  } else {
    for (let i = 0; i < notes.length; i += notesPerRow) {
      rows.push(
        notes.slice(i, i + notesPerRow).map((note, offset) => ({
          note,
          originalIdx: i + offset,
        })),
      );
    }
  }

  const leftPad = 58;
  const slotW = compact ? 54 : 64;
  const maxCols = Math.max(4, Math.min(notesPerRow, notes.length || 4));
  const width = leftPad + maxCols * slotW + 22;
  const height = compact ? 170 : 186;
  const staffLines = [0, 1, 2, 3, 4].map((i) => STAFF_TOP_Y + i * LINE_GAP);

  return (
    <div className="w-full space-y-2" role="region" aria-label={title}>
      {rows.map((rowItems, rowIdx) => (
        <svg
          key={rowIdx}
          viewBox={`0 0 ${width} ${height}`}
          className={`mx-auto block h-auto w-full ${
            compact ? 'max-h-[160px]' : 'max-h-[180px]'
          }`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`${title} row ${rowIdx + 1}`}
        >
          {/* 5 horizontal staff lines: F5, D5, B4, G4, E4 */}
          {staffLines.map((y, idx) => (
            <line
              key={idx}
              x1={8}
              y1={y}
              x2={width - 8}
              y2={y}
              stroke="var(--hw-ink-muted)"
              strokeWidth={1.6}
              strokeOpacity={0.6}
            />
          ))}

          {/* Bar lines at start and end */}
          <line
            x1={8}
            y1={STAFF_TOP_Y}
            x2={8}
            y2={STAFF_TOP_Y + 4 * LINE_GAP}
            stroke="var(--hw-ink)"
            strokeWidth={2.5}
          />
          <line
            x1={width - 8}
            y1={STAFF_TOP_Y}
            x2={width - 8}
            y2={STAFF_TOP_Y + 4 * LINE_GAP}
            stroke="var(--hw-ink)"
            strokeWidth={3}
          />

          {/* Treble Clef glyph */}
          <text
            x={16}
            y={STAFF_TOP_Y + 41}
            fill="var(--hw-ink)"
            fontSize="64"
            fontFamily="Georgia, 'Times New Roman', serif"
            aria-hidden="true"
          >
            𝄞
          </text>

          {rowItems.map(({ note: n, originalIdx }, colIdx) => {
            const info = getNoteDetails(n.hole, n.direction);
            const cx = leftPad + colIdx * slotW + slotW / 2;
            const cy = STEP_Y(info.staffStep);
            const isHighOctave = info.staffStep >= 15;
            const isHighlighted =
              originalIdx === activeIndex ||
              (highlightNote !== null &&
                highlightNote.hole === n.hole &&
                highlightNote.direction === n.direction &&
                activeIndex === -1);
            const noteColor =
              n.direction === 'blow' ? 'var(--hw-blow)' : 'var(--hw-draw)';
            const fill = isHighlighted ? 'var(--hw-sun)' : noteColor;
            const stemUp = info.staffStep < 6;

            const needsMiddleCLedger = info.staffStep === 0;
            const needsHighALedger = !isHighOctave && info.staffStep >= 12;
            const needsHighCLedger = !isHighOctave && info.staffStep >= 14;

            return (
              <g
                key={`${originalIdx}-${n.hole}-${n.direction}`}
                onClick={() => onNoteClick?.(n.hole, n.direction)}
                className={onNoteClick ? 'cursor-pointer' : undefined}
                tabIndex={onNoteClick ? 0 : undefined}
                role={onNoteClick ? 'button' : undefined}
                aria-label={
                  hideLabels
                    ? `Play mystery note ${originalIdx + 1}`
                    : `Note ${info.note}, ${info.solfa}, Hole ${n.hole} ${n.direction === 'blow' ? 'Blow' : 'Draw'}`
                }
                onKeyDown={(e) => {
                  if (onNoteClick && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onNoteClick(n.hole, n.direction);
                  }
                }}
              >
                {isHighlighted && (
                  <rect
                    x={cx - 21}
                    y={10}
                    width={42}
                    height={height - 16}
                    rx={10}
                    fill="var(--hw-sun-soft)"
                    stroke="var(--hw-ink-outline)"
                    strokeWidth={2}
                  />
                )}

                {needsMiddleCLedger && (
                  <line
                    x1={cx - 15}
                    y1={STAFF_TOP_Y + 5 * LINE_GAP}
                    x2={cx + 15}
                    y2={STAFF_TOP_Y + 5 * LINE_GAP}
                    stroke="var(--hw-ink)"
                    strokeWidth={2}
                  />
                )}
                {needsHighALedger && (
                  <line
                    x1={cx - 15}
                    y1={STAFF_TOP_Y - LINE_GAP}
                    x2={cx + 15}
                    y2={STAFF_TOP_Y - LINE_GAP}
                    stroke="var(--hw-ink)"
                    strokeWidth={2}
                  />
                )}
                {needsHighCLedger && (
                  <line
                    x1={cx - 15}
                    y1={STAFF_TOP_Y - 2 * LINE_GAP}
                    x2={cx + 15}
                    y2={STAFF_TOP_Y - 2 * LINE_GAP}
                    stroke="var(--hw-ink)"
                    strokeWidth={2}
                  />
                )}

                {isHighOctave && (
                  <text
                    x={cx}
                    y={24}
                    textAnchor="middle"
                    fill="var(--hw-ink-muted)"
                    fontSize="12"
                    fontWeight={700}
                    fontFamily="var(--font-mono)"
                  >
                    8va
                  </text>
                )}

                <line
                  x1={stemUp ? cx + 8 : cx - 8}
                  y1={cy}
                  x2={stemUp ? cx + 8 : cx - 8}
                  y2={stemUp ? cy - 34 : cy + 34}
                  stroke="var(--hw-ink-outline)"
                  strokeWidth={2.2}
                />

                <ellipse
                  cx={cx}
                  cy={cy}
                  rx={9.5}
                  ry={7}
                  transform={`rotate(-18 ${cx} ${cy})`}
                  fill={fill}
                  stroke="var(--hw-ink-outline)"
                  strokeWidth={2}
                />

                {!hideLabels ? (
                  <>
                    <text
                      x={cx}
                      y={height - 32}
                      textAnchor="middle"
                      fill={noteColor}
                      fontSize="13"
                      fontWeight={800}
                      fontFamily="var(--font-mono)"
                    >
                      {info.symbol}
                      {info.hole}
                    </text>
                    <text
                      x={cx}
                      y={height - 15}
                      textAnchor="middle"
                      fill="var(--hw-ink)"
                      fontSize="12"
                      fontWeight={700}
                      fontFamily="var(--font-body)"
                    >
                      {showSolfa ? info.solfa : info.note}
                    </text>
                  </>
                ) : (
                  <text
                    x={cx}
                    y={height - 20}
                    textAnchor="middle"
                    fill="var(--hw-ink-muted)"
                    fontSize="14"
                    fontWeight={800}
                    fontFamily="var(--font-mono)"
                  >
                    ?
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
}
