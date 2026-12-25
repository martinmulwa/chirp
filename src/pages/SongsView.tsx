// Developed by MULWA
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Drum,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Star,
} from 'lucide-react';
import { harmonicaSynth } from '../audio/harmonicaSynth';
import { getNoteDetails } from '../data/harmonicaData';
import { SONGS, getSongById } from '../data/songs';
import type {
  BreathDirection,
  HarmonicaVisualMode,
  LearnerProgress,
  NoteEvent,
  Song,
} from '../types';
import { pluralize } from '../utils/format';
import { isNoteMatch } from '../utils/progressStore';
import { HarmonicaStage } from '../components/harmonica/HarmonicaStage';
import { MusicalStaff } from '../components/music/MusicalStaff';
import { ScribbleSparkle, ScribbleWaveUnderline } from '../components/common/KawaiiDoodles';
import songsArt from '../assets/images/songs.webp';

interface SongsViewProps {
  selectedSongId: string | null;
  onSelectSong: (songId: string | null) => void;
  progress: LearnerProgress;
  activeNote: NoteEvent | null;
  lastNoteSeq: number;
  exploded: number;
  onExplodedChange: (val: number) => void;
  visualMode: HarmonicaVisualMode;
  onVisualModeChange: (mode: HarmonicaVisualMode) => void;
  selectedDirection: BreathDirection;
  onDirectionChange: (dir: BreathDirection) => void;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  onCompleteSong: (songId: string, starsReward: number) => void;
}

export function SongsView(props: SongsViewProps) {
  const [levelFilter, setLevelFilter] = useState<number>(0);

  if (props.selectedSongId) {
    const song = getSongById(props.selectedSongId);
    if (song) {
      return (
        <SongPlayer
          song={song}
          onBack={() => props.onSelectSong(null)}
          {...props}
        />
      );
    }
  }

  const filtered =
    levelFilter === 0 ? SONGS : SONGS.filter((s) => s.level === levelFilter);

  return (
    <div className="space-y-6 pb-10">
      <div className="hw-panel-ink overflow-hidden">
        <div className="grid items-center gap-5 p-5 sm:p-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-2">
            <div className="inline-flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
                  Songbook
                </h1>
                <ScribbleSparkle size={18} color="#2f80ed" />
              </div>
              <ScribbleWaveUnderline width={88} color="#2f80ed" className="mt-0.5" />
            </div>
            <p className="text-sm font-medium text-[var(--hw-ink-muted)]">
              {SONGS.length} classic tunes · tab &amp; staff
            </p>
          </div>
          <div className="hw-art-frame aspect-[16/9] max-h-[200px] w-full">
            <img
              src={songsArt}
              alt="Minimalist kawaii chibi Chirp yellow songbird wearing a coral bow tie blowing a harmonica with a pastel heart melody ribbon"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain p-1"
            />
          </div>
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { val: 0, label: 'All Songs' },
          { val: 1, label: 'Starter (1)' },
          { val: 2, label: 'Easy (2)' },
          { val: 3, label: 'Growing (3)' },
          { val: 4, label: 'Explorer (4)' },
        ].map((f) => (
          <button
            key={f.val}
            type="button"
            onClick={() => setLevelFilter(f.val)}
            aria-pressed={levelFilter === f.val}
            className={`hw-btn min-h-[44px] px-3.5 text-sm ${
              levelFilter === f.val ? 'hw-btn-sun' : 'hw-btn-surface'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Song Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((song) => {
          const done = props.progress.completedSongs.includes(song.id);
          return (
            <article
              key={song.id}
              className="hw-panel flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div
                  className="flex items-center justify-between border-b-2 border-[var(--hw-ink-outline)] px-4 py-2.5 text-xs font-bold text-white"
                  style={{ backgroundColor: song.color }}
                >
                  <span>Level {song.level} · {song.notes.length} notes</span>
                  <span className="font-mono-num">{song.bpm} BPM</span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
                      {song.title}
                    </h2>
                    {done && (
                      <Check
                        className="h-5 w-5 shrink-0 text-[var(--hw-mint)]"
                        aria-label="Song learned"
                      />
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[var(--hw-ink-muted)]">
                    {song.composer}
                  </div>
                  <p className="mt-2.5 text-sm text-[var(--hw-ink-muted)]">
                    {song.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t-2 border-[var(--hw-border)] px-5 py-3">
                {done && (props.progress.songStars[song.id] ?? 0) > 0 ? (
                  <span
                    className="inline-flex items-center gap-0.5"
                    aria-label={`${props.progress.songStars[song.id]} of 3 mastery stars`}
                  >
                    {[1, 2, 3].map((idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx <= (props.progress.songStars[song.id] ?? 0)
                            ? 'fill-[var(--hw-sun)] text-[var(--hw-ink-outline)]'
                            : 'text-[var(--hw-border)]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-[var(--hw-ink)]">
                    <Star className="h-4 w-4 fill-[var(--hw-sun)] text-[var(--hw-ink-outline)]" aria-hidden="true" />
                    {pluralize(song.starsReward, 'star')}
                  </span>
                )}
                <a
                  href={`/s/${encodeURIComponent(song.id)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    props.onSelectSong(song.id);
                  }}
                  className={`hw-btn inline-flex min-h-[44px] items-center px-4 text-sm ${
                    done ? 'hw-btn-mint' : 'hw-btn-sun'
                  }`}
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{done ? 'Play Again' : 'Open Song'}</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

interface SongPlayerProps extends SongsViewProps {
  song: Song;
  onBack: () => void;
}

function SongPlayer({
  song,
  onBack,
  progress,
  activeNote,
  lastNoteSeq,
  exploded,
  onExplodedChange,
  visualMode,
  onVisualModeChange,
  selectedDirection,
  onDirectionChange,
  onPlayNote,
  onCompleteSong,
}: SongPlayerProps) {
  const [mode, setMode] = useState<'demo' | 'practice'>('demo');
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempoPct, setTempoPct] = useState(75);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [viewFormat, setViewFormat] = useState<'tab' | 'both'>('both');
  const [repeatOn, setRepeatOn] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [songDone, setSongDone] = useState(false);
  const timerRef = useRef<number | null>(null);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Demo auto-playback scheduler
  useEffect(() => {
    if (!isPlaying || mode !== 'demo') {
      stopTimer();
      return;
    }

    const step = song.notes[currentIdx];
    if (!step) {
      if (repeatOn) {
        setCurrentIdx(0);
      } else {
        setIsPlaying(false);
        setSongDone(true);
        onCompleteSong(song.id, song.starsReward);
        harmonicaSynth.playSuccess();
      }
      return;
    }

    const effectiveBpm = Math.max(36, Math.round((song.bpm * tempoPct) / 100));
    const beatMs = (60 / effectiveBpm) * 1000;
    const durMs = Math.max(240, step.beats * beatMs);
    if (metronomeOn) {
      harmonicaSynth.playBeatTick(currentIdx === 0);
    }
    harmonicaSynth.playNote(step.hole, step.direction, Math.max(0.28, (durMs / 1000) * 0.9));

    timerRef.current = window.setTimeout(() => {
      if (currentIdx + 1 >= song.notes.length) {
        if (repeatOn) {
          setCurrentIdx(0);
        } else {
          setIsPlaying(false);
          setSongDone(true);
          onCompleteSong(song.id, song.starsReward);
          harmonicaSynth.playSuccess();
        }
      } else {
        setCurrentIdx((i) => i + 1);
      }
    }, durMs);

    return stopTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, mode, currentIdx, tempoPct, metronomeOn, repeatOn, song]);

  // Step-by-step practice matcher
  useEffect(() => {
    if (mode !== 'practice' || !activeNote || songDone || lastNoteSeq === 0) return;
    const expected = song.notes[currentIdx];
    if (!expected) return;

    if (isNoteMatch(activeNote, expected)) {
      if (currentIdx + 1 >= song.notes.length) {
        setSongDone(true);
        onCompleteSong(song.id, song.starsReward);
        harmonicaSynth.playSuccess();
      } else {
        setCurrentIdx((i) => i + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastNoteSeq]);

  useEffect(() => {
    return stopTimer;
  }, []);

  const currentStep = song.notes[currentIdx];
  const highlightNotes = useMemo<NoteEvent[]>(() => {
    if (songDone || !currentStep) return [];
    return [{ hole: currentStep.hole, direction: currentStep.direction }];
  }, [currentStep, songDone]);

  const staffNotes = useMemo<NoteEvent[]>(
    () => song.notes.map((n) => ({ hole: n.hole, direction: n.direction })),
    [song.notes],
  );
  const effectiveBpm = Math.max(36, Math.round((song.bpm * tempoPct) / 100));

  const handleRestart = () => {
    stopTimer();
    setIsPlaying(false);
    setCurrentIdx(0);
    setSongDone(false);
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopTimer();
            onBack();
          }}
          className="hw-btn hw-btn-surface px-3.5 py-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Songbook</span>
        </button>

        <div className="text-center">
          <div className="text-xs font-bold text-[var(--hw-ink-muted)]">
            Level {song.level} · {song.composer}
          </div>
          <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
            {song.title}
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              stopTimer();
              setIsPlaying(false);
              setMode('demo');
              setSongDone(false);
            }}
            aria-pressed={mode === 'demo'}
            className={`hw-btn min-h-[44px] px-3.5 text-sm ${
              mode === 'demo' ? 'hw-btn-blow' : 'hw-btn-surface'
            }`}
          >
            Demo
          </button>
          <button
            type="button"
            onClick={() => {
              stopTimer();
              setIsPlaying(false);
              setMode('practice');
              setCurrentIdx(0);
              setSongDone(false);
            }}
            aria-pressed={mode === 'practice'}
            className={`hw-btn min-h-[44px] px-3.5 text-sm ${
              mode === 'practice' ? 'hw-btn-sun' : 'hw-btn-surface'
            }`}
          >
            Step Practice
          </button>
        </div>
      </div>

      {/* Song Transport Bar */}
      <div
        className="hw-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3"
        style={{ backgroundColor: 'var(--hw-surface)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'demo' ? (
            <button
              type="button"
              onClick={() => {
                if (songDone) {
                  setSongDone(false);
                  setCurrentIdx(0);
                }
                setIsPlaying((p) => !p);
              }}
              className="hw-btn hw-btn-sun px-5 py-2 text-sm"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Play Demo</span>
                </>
              )}
            </button>
          ) : (
            <span className="text-sm font-bold text-[var(--hw-ink)]">
              Play the glowing hole below to advance!
            </span>
          )}

          <button
            type="button"
            onClick={handleRestart}
            className="hw-btn hw-btn-surface px-3.5 py-2 text-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restart</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'demo' && (
            <>
              <label className="flex items-center gap-2 border-2 border-[var(--hw-border)] bg-[var(--hw-surface-alt)] px-3 py-1.5 text-xs font-bold text-[var(--hw-ink)]" style={{ borderRadius: '10px' }}>
                <span className="whitespace-nowrap font-mono-num">
                  Tempo {tempoPct}% ({effectiveBpm} BPM)
                </span>
                <input
                  type="range"
                  min={50}
                  max={125}
                  step={5}
                  value={tempoPct}
                  onChange={(e) => setTempoPct(Number(e.target.value))}
                  aria-label="Song playback tempo percentage"
                  className="w-24 accent-[var(--hw-sun)]"
                />
              </label>
              <button
                type="button"
                onClick={() => setMetronomeOn((m) => !m)}
                aria-pressed={metronomeOn}
                className={`hw-btn min-h-[44px] px-3 text-xs ${
                  metronomeOn ? 'hw-btn-mint' : 'hw-btn-surface'
                }`}
              >
                <Drum className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tick {metronomeOn ? 'On' : 'Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRepeatOn((r) => !r)}
                aria-pressed={repeatOn}
                className={`hw-btn min-h-[44px] px-3 text-xs ${
                  repeatOn ? 'hw-btn-lav' : 'hw-btn-surface'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Repeat</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setViewFormat((v) => (v === 'tab' ? 'both' : 'tab'))}
            aria-pressed={viewFormat === 'both'}
            className={`hw-btn min-h-[44px] px-3 text-xs ${
              viewFormat === 'both' ? 'hw-btn-blow' : 'hw-btn-surface'
            }`}
          >
            {viewFormat === 'both' ? 'Staff + Tab' : 'Tab Only'}
          </button>
          <span className="font-mono-num text-xs font-bold text-[var(--hw-ink-muted)]">
            {Math.min(currentIdx + (songDone ? 0 : 1), song.notes.length)}/{song.notes.length}
          </span>
        </div>
      </div>

      {/* Completion Callout */}
      {songDone && (
        <div
          className="hw-panel flex flex-wrap items-center justify-between gap-4 p-4 animate-hw-pop"
          style={{ backgroundColor: 'var(--hw-mint-soft)', borderColor: 'var(--hw-green)' }}
        >
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--hw-ink)]">
              Well played — {song.title} complete
            </h2>
            <p className="text-sm text-[var(--hw-ink-muted)]">
              Earned +{pluralize(song.starsReward, 'star')} on first completion.
            </p>
          </div>
          <button type="button" onClick={handleRestart} className="hw-btn hw-btn-primary px-4 py-2 text-sm">
            Play Again
          </button>
        </div>
      )}

      {/* Optional Live Treble Clef Musical Staff synced with song */}
      {viewFormat === 'both' && (
        <div
          className="hw-panel p-4"
          style={{ backgroundColor: 'var(--hw-surface)' }}
        >
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--hw-ink-muted)]">
            <span>Musical Staff (Treble Clef · tap any note to hear it)</span>
            <span>Listen First (Suzuki Tip): hum the melody before playing!</span>
          </div>
          <MusicalStaff
            notes={staffNotes}
            activeIndex={songDone ? -1 : currentIdx}
            showSolfa
            compact
            onNoteClick={(hole, direction) => onPlayNote(hole, direction)}
            title={`${song.title} musical staff`}
          />
        </div>
      )}

      {/* Note-by-Note Tab Strip (zero horizontal scrollbar) */}
      <div
        className="hw-panel p-3.5 sm:p-4"
        style={{ backgroundColor: 'var(--hw-surface-alt)' }}
      >
        <div className="grid grid-cols-4 gap-2 min-[390px]:grid-cols-5 sm:flex sm:flex-wrap sm:items-stretch">
          {song.notes.map((step, idx) => {
            const info = getNoteDetails(step.hole, step.direction);
            const active = !songDone && idx === currentIdx;
            const past = songDone || idx < currentIdx;

            return (
              <button
                key={`${idx}-${step.hole}-${step.direction}`}
                type="button"
                onClick={() => {
                  setCurrentIdx(idx);
                  harmonicaSynth.playNote(step.hole, step.direction, 0.5);
                }}
                aria-label={`Note ${idx + 1}: Hole ${step.hole} ${step.direction}, ${info.note}, ${info.solfa}`}
                className={`flex min-h-[70px] min-w-0 flex-col items-center justify-center border-2 px-1.5 py-1.5 transition-transform sm:min-w-[58px] sm:px-2 sm:py-2 ${
                  active
                    ? '-translate-y-1 border-[var(--hw-ink-outline)] ring-2 ring-[var(--hw-sun)]'
                    : 'border-[var(--hw-border)]'
                }`}
                style={{
                  borderRadius: '12px',
                  backgroundColor: past
                    ? 'var(--hw-mint-soft)'
                    : active
                      ? step.direction === 'blow'
                        ? 'var(--hw-blow)'
                        : 'var(--hw-draw)'
                      : 'var(--hw-surface)',
                  color: active
                    ? '#ffffff'
                    : past
                      ? 'var(--hw-mint)'
                      : step.direction === 'blow'
                        ? 'var(--hw-blow-ink)'
                        : 'var(--hw-draw-ink)',
                }}
              >
                {step.direction === 'blow' ? (
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="font-mono-num text-base font-bold leading-tight">
                  {step.hole}
                </span>
                <span className="text-xs font-bold opacity-95">{info.label}</span>
                {step.lyric && (
                  <span className="mt-1 text-xs font-semibold opacity-85">
                    {step.lyric}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-[var(--hw-ink-muted)]">
          Tip: {song.introTip} Tap any note box above to preview its sound.
        </p>
      </div>

      {/* Interactive 3D Harmonica synced live to song tab */}
      <HarmonicaStage
        finishId={progress.selectedFinish}
        worldId={progress.selectedWorld}
        darkMode={progress.settings.theme === 'dark'}
        simple2DMode={progress.settings.simple2DMode}
        reducedMotion={progress.settings.reducedMotion}
        activeNote={
          mode === 'demo' && isPlaying && currentStep
            ? { hole: currentStep.hole, direction: currentStep.direction }
            : activeNote
        }
        highlightNotes={highlightNotes}
        exploded={exploded}
        onExplodedChange={onExplodedChange}
        visualMode={visualMode}
        onVisualModeChange={onVisualModeChange}
        selectedDirection={selectedDirection}
        onDirectionChange={onDirectionChange}
        onPlayNote={onPlayNote}
        heightClass="h-[290px] sm:h-[340px]"
      />
    </div>
  );
}
