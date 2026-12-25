// Developed by MULWA
import { useRef, useState } from 'react';
import {
  Circle,
  Drum,
  Music2,
  Play,
  Save,
  Square,
  Trash2,
} from 'lucide-react';
import { harmonicaSynth } from '../audio/harmonicaSynth';
import type {
  BreathDirection,
  FinishId,
  HarmonicaVisualMode,
  LearnerProgress,
  NoteEvent,
  RecordedNote,
  SavedMelody,
  WorldId,
} from '../types';
import { pluralize } from '../utils/format';
import { HarmonicaStage } from '../components/harmonica/HarmonicaStage';
import { MetronomeWidget } from '../components/music/MetronomeWidget';
import { MusicalStaff } from '../components/music/MusicalStaff';
import { ScribbleSparkle, ScribbleWaveUnderline } from '../components/common/KawaiiDoodles';
import studioArt from '../assets/images/studio.webp';

interface PlaygroundViewProps {
  progress: LearnerProgress;
  activeNote: NoteEvent | null;
  exploded: number;
  onExplodedChange: (val: number) => void;
  visualMode: HarmonicaVisualMode;
  onVisualModeChange: (mode: HarmonicaVisualMode) => void;
  selectedDirection: BreathDirection;
  onDirectionChange: (dir: BreathDirection) => void;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  onSelectFinish: (id: FinishId) => void;
  onSelectWorld: (id: WorldId) => void;
  onSaveMelody: (melody: SavedMelody) => void;
  onDeleteMelody: (id: string) => void;
}

export function PlaygroundView({
  progress,
  activeNote,
  exploded,
  onExplodedChange,
  visualMode,
  onVisualModeChange,
  selectedDirection,
  onDirectionChange,
  onPlayNote,
  onSelectFinish,
  onSelectWorld,
  onSaveMelody,
  onDeleteMelody,
}: PlaygroundViewProps) {
  const [showMetronome, setShowMetronome] = useState(false);
  const [pentatonicOnly, setPentatonicOnly] = useState(false);
  const [recentNotes, setRecentNotes] = useState<NoteEvent[]>([
    { hole: 4, direction: 'blow' },
    { hole: 5, direction: 'blow' },
    { hole: 6, direction: 'blow' },
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [recorded, setRecorded] = useState<RecordedNote[]>([]);
  const [melodyName, setMelodyName] = useState('');
  const recordStartRef = useRef<number>(0);

  const handleStagePlay = (hole: number, direction: BreathDirection) => {
    onPlayNote(hole, direction);
    setRecentNotes((prev) => [...prev.slice(-5), { hole, direction }]);
    if (isRecording && recorded.length < 32) {
      const offsetMs = Math.max(0, Date.now() - recordStartRef.current);
      setRecorded((prev) => [...prev, { hole, direction, offsetMs }]);
    }
  };

  const toggleRecording = () => {
    if (!isRecording) {
      recordStartRef.current = Date.now();
      setRecorded([]);
      setIsRecording(true);
    } else {
      setIsRecording(false);
    }
  };

  const playbackRecorded = (notes: RecordedNote[]) => {
    if (notes.length === 0) return;
    const baseOffset = notes[0].offsetMs;
    notes.forEach((n, idx) => {
      const delay = Math.min(idx * 2200, Math.max(0, n.offsetMs - baseOffset));
      window.setTimeout(() => {
        onPlayNote(n.hole, n.direction);
      }, delay);
    });
  };

  const handleSave = () => {
    if (recorded.length === 0) return;
    const cleanName = melodyName.trim() || `My Tune ${progress.savedMelodies.length + 1}`;
    onSaveMelody({
      id: `tune-${Date.now()}`,
      name: cleanName,
      createdAt: new Date().toLocaleDateString(),
      notes: recorded,
    });
    setMelodyName('');
    setRecorded([]);
    harmonicaSynth.playSuccess();
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Playful Chibi Studio Header */}
      <div className="hw-panel-ink overflow-hidden">
        <div className="grid items-center gap-5 p-5 sm:p-6 md:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-3">
            <div>
              <div className="inline-flex flex-col">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
                    Sound Studio
                  </h1>
                  <ScribbleSparkle size={18} color="#ffb703" />
                </div>
                <ScribbleWaveUnderline width={104} color="#10b981" className="mt-0.5" />
              </div>
              <p className="mt-1.5 max-w-md text-sm text-[var(--hw-ink-muted)]">
                Tap notes freely, jam with the metronome, try pentatonic mode, and record your melodies locally.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPentatonicOnly((p) => !p)}
                aria-pressed={pentatonicOnly}
                aria-label={pentatonicOnly ? 'Turn off Pentatonic Mode' : 'Turn on Pentatonic Mode'}
                title={pentatonicOnly ? 'Pentatonic Mode On' : 'Pentatonic Mode'}
                className={`hw-btn h-10 px-3 text-xs ${
                  pentatonicOnly ? 'hw-btn-primary' : 'hw-btn-surface'
                }`}
              >
                <Music2 className="h-4 w-4" aria-hidden="true" />
                <span>Pentatonic</span>
              </button>
              <button
                type="button"
                onClick={() => setShowMetronome((m) => !m)}
                aria-pressed={showMetronome}
                aria-label={showMetronome ? 'Hide Metronome' : 'Show Metronome'}
                title="Toggle Metronome"
                className={`hw-btn h-10 px-3 text-xs ${
                  showMetronome ? 'hw-btn-primary' : 'hw-btn-surface'
                }`}
              >
                <Drum className="h-4 w-4" aria-hidden="true" />
                <span>Metronome</span>
              </button>
              <button
                type="button"
                onClick={toggleRecording}
                aria-label={isRecording ? `Stop recording (${recorded.length} notes)` : 'Record melody'}
                title={isRecording ? `Stop (${recorded.length})` : 'Record Melody'}
                className={`hw-btn h-10 px-3 text-xs ${
                  isRecording ? 'hw-btn-draw' : 'hw-btn-surface'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span className="font-mono-num">{recorded.length}</span>
                  </>
                ) : (
                  <>
                    <Circle className="h-3.5 w-3.5 fill-[var(--hw-draw)] text-[var(--hw-draw)]" aria-hidden="true" />
                    <span>Record</span>
                  </>
                )}
              </button>
              {recorded.length > 0 && !isRecording && (
                <button
                  type="button"
                  onClick={() => playbackRecorded(recorded)}
                  aria-label="Play back recorded melody"
                  title="Play Back"
                  className="hw-btn hw-btn-blow h-10 px-3 text-xs"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Play</span>
                </button>
              )}
            </div>
          </div>
          <div className="hw-art-frame aspect-[16/9] max-h-[200px] w-full">
            <img
              src={studioArt}
              alt="Minimalist kawaii chibi Chirp yellow songbird wearing pastel lavender headphones with a harmonica beside a desk microphone"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain p-1"
            />
          </div>
        </div>
      </div>

      {/* Main 2D Interactive Harmonica Studio (with Inside Cutaway & 5+5 toggle) */}
      <HarmonicaStage
        finishId={progress.selectedFinish}
        worldId={progress.selectedWorld}
        darkMode={progress.settings.theme === 'dark'}
        simple2DMode={progress.settings.simple2DMode}
        reducedMotion={progress.settings.reducedMotion}
        activeNote={activeNote}
        exploded={exploded}
        onExplodedChange={onExplodedChange}
        visualMode={visualMode}
        onVisualModeChange={onVisualModeChange}
        selectedDirection={selectedDirection}
        onDirectionChange={onDirectionChange}
        onPlayNote={handleStagePlay}
        pentatonicOnly={pentatonicOnly}
        defaultCutawayOpen={false}
      />

      {/* Live Staff Ribbon showing the last 6 notes played */}
      <div className="hw-panel p-4">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--hw-ink-muted)]">
          <span>Your Last {recentNotes.length} Notes on the Musical Staff</span>
          {pentatonicOnly && (
            <span className="text-[var(--hw-sun)]">
              Orff Pentatonic (Do · Re · Mi · Sol · La) — every note sounds great together!
            </span>
          )}
        </div>
        <MusicalStaff
          notes={recentNotes}
          activeIndex={recentNotes.length - 1}
          compact
          showSolfa
          onNoteClick={(hole, direction) => handleStagePlay(hole, direction)}
          title="Recent notes played on the musical staff"
        />
      </div>

      {showMetronome && <MetronomeWidget compact initialBpm={80} />}

      {/* Save Recorded Melody Bar */}
      {recorded.length > 0 && !isRecording && (
        <div className="hw-panel flex flex-wrap items-center gap-3 p-4" style={{ backgroundColor: 'var(--hw-sun-soft)' }}>
          <input
            type="text"
            value={melodyName}
            onChange={(e) => setMelodyName(e.target.value)}
            placeholder="Name your tune (e.g., Sunny Song)"
            maxLength={32}
            className="min-w-0 w-full flex-1 border-2 border-[var(--hw-ink-outline)] bg-[var(--hw-surface)] px-3 py-2 text-sm font-semibold text-[var(--hw-ink)] sm:w-auto"
            style={{ borderRadius: '12px' }}
            aria-label="Melody name"
          />
          <button type="button" onClick={handleSave} className="hw-btn hw-btn-sun px-4 py-2 text-sm">
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Locally</span>
          </button>
        </div>
      )}

      {/* Saved Melodies List */}
      {progress.savedMelodies.length > 0 && (
        <section className="hw-panel space-y-3 p-5">
          <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
            Your Saved Tunes
          </h2>
          <div className="divide-y-2 divide-[var(--hw-border)]">
            {progress.savedMelodies.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-display text-base font-bold text-[var(--hw-ink)]">
                    {m.name}
                  </div>
                  <div className="text-xs font-semibold text-[var(--hw-ink-muted)]">
                    {pluralize(m.notes.length, 'note')} · Saved {m.createdAt}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playbackRecorded(m.notes)}
                    aria-label={`Play ${m.name}`}
                    title={`Play ${m.name}`}
                    className="hw-btn hw-btn-mint h-9 w-9 p-0"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMelody(m.id)}
                    aria-label={`Delete ${m.name}`}
                    className="hw-btn hw-btn-surface px-2.5 py-1.5 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
