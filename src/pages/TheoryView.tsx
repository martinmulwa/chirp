import type { BreathDirection, NoteEvent } from '../types';
import { MusicTheoryLab } from '../components/music/MusicTheoryLab';

/**
 * Dedicated spacious Music Theory Studio page (separated from Practice so neither screen is congested).
 * Credit: Developed by MULWA.
 */
interface TheoryViewProps {
  activeNote: NoteEvent | null;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
}

export function TheoryView({ activeNote, onPlayNote }: TheoryViewProps) {
  return (
    <div className="space-y-8 pb-10">
      <h1 className="sr-only">Music Theory Lab</h1>
      <MusicTheoryLab activeNote={activeNote} onPlayNote={onPlayNote} />
    </div>
  );
}
