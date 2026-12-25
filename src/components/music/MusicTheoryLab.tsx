import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { harmonicaSynth } from '../../audio/harmonicaSynth';
import { SOLFA_MAP } from '../../data/harmonicaData';
import type { BreathDirection, NoteEvent } from '../../types';
import { MusicalStaff } from './MusicalStaff';
import { PianoBridge } from './PianoBridge';
import { ScribbleSparkle, ScribbleWaveUnderline } from '../common/KawaiiDoodles';
import theoryArt from '../../assets/images/theory.webp';

/**
 * Interactive Music Theory Lab tailored for children under 12 and complete beginners.
 * Connects the 10-hole C harmonica directly to Treble Staff reading, Piano keys,
 * Kodály Solfa syllables, Chords (Major vs. Minor moods), and Rhythm durations.
 * Credit: Developed by MULWA.
 */
interface MusicTheoryLabProps {
  activeNote: NoteEvent | null;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
}

const C_SCALE_EVENTS: NoteEvent[] = [
  { hole: 4, direction: 'blow' },
  { hole: 4, direction: 'draw' },
  { hole: 5, direction: 'blow' },
  { hole: 5, direction: 'draw' },
  { hole: 6, direction: 'blow' },
  { hole: 6, direction: 'draw' },
  { hole: 7, direction: 'draw' },
  { hole: 7, direction: 'blow' },
];

const RHYTHM_BLOCKS = [
  {
    name: 'Quarter Note',
    syllable: 'Ta',
    beats: 1,
    symbol: '♩',
    cue: 'One steady clap or walk step',
    color: '#008e9b',
    taps: [0],
  },
  {
    name: 'Two Eighth Notes',
    syllable: 'Ti-Ti',
    beats: 1,
    symbol: '♫',
    cue: 'Two quick equal taps (like "ap-ple")',
    color: '#f0ad18',
    taps: [0, 320],
  },
  {
    name: 'Half Note',
    syllable: 'Ta-a',
    beats: 2,
    symbol: '𝅗𝅥',
    cue: 'Hold one calm note for two beats',
    color: '#1f9d6b',
    taps: [0],
    duration: 1.0,
  },
  {
    name: 'Quarter Rest',
    syllable: 'Shh!',
    beats: 1,
    symbol: '𝄽',
    cue: 'Stay completely quiet for one beat',
    color: '#6c55c9',
    taps: [] as number[],
  },
];

export function MusicTheoryLab({ activeNote, onPlayNote }: MusicTheoryLabProps) {
  const [recentNotes, setRecentNotes] = useState<NoteEvent[]>([
    { hole: 4, direction: 'blow' },
    { hole: 4, direction: 'draw' },
    { hole: 5, direction: 'blow' },
    { hole: 6, direction: 'blow' },
  ]);
  const [showPenta, setShowPenta] = useState(false);

  const handlePlay = (hole: number, direction: BreathDirection) => {
    onPlayNote(hole, direction);
    setRecentNotes((prev) => [...prev.slice(-5), { hole, direction }]);
  };

  const playScale = () => {
    setRecentNotes(C_SCALE_EVENTS);
    C_SCALE_EVENTS.forEach((n, idx) => {
      window.setTimeout(() => {
        onPlayNote(n.hole, n.direction);
      }, idx * 420);
    });
  };

  return (
    <div className="space-y-6">
      {/* Clean Brilliant Theory Header */}
      <div className="hw-panel-ink overflow-hidden">
        <div className="grid items-center gap-5 p-5 sm:p-6 md:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-2">
            <div className="inline-flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
                  Music Theory Lab
                </h1>
                <ScribbleSparkle size={18} color="#8b5cf6" />
              </div>
              <ScribbleWaveUnderline width={116} color="#8b5cf6" className="mt-0.5" />
            </div>
            <p className="text-sm font-medium text-[var(--hw-ink-muted)]">
              Staff, piano bridge, solfège, chords &amp; rhythm
            </p>
          </div>
          <div className="hw-art-frame aspect-[16/9] max-h-[200px] w-full">
            <img
              src={theoryArt}
              alt="Minimalist kawaii chibi Chirp yellow songbird wearing round teal glasses pointing with a baton at piano keys and a treble clef"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain p-1"
            />
          </div>
        </div>
      </div>

      {/* 1. Treble Staff & Live Harmonica Bridge */}
      <section className="hw-panel-ink space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
              1. The Musical Staff (Treble Clef)
            </h2>
            <p className="mt-1 max-w-2xl text-base text-[var(--hw-ink-muted)]">
              Five lines and four spaces draw a map of pitch. Higher dots sound higher! Tap any note below or play the C Major scale to watch it climb.
            </p>
          </div>
          <button
            type="button"
            onClick={playScale}
            className="hw-btn hw-btn-sun min-h-[44px] px-4 text-sm"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Play C Major Scale</span>
          </button>
        </div>

        <div
          className="border-2 border-[var(--hw-border)] p-3"
          style={{ borderRadius: '12px', backgroundColor: 'var(--hw-surface-alt)' }}
        >
          <MusicalStaff
            notes={recentNotes}
            highlightNote={activeNote}
            onNoteClick={handlePlay}
            title="Live Musical Staff"
          />
        </div>
      </section>

      {/* 2. Piano Keys <-> Harmonica Holes Bridge */}
      <section className="hw-panel space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
              2. Piano Keys Meet Harmonica Holes
            </h2>
            <p className="mt-1 text-base text-[var(--hw-ink-muted)]">
              A C harmonica plays the exact same seven notes as the white keys on a piano! Notice how Hole 7 flips so Draw (B5) comes before Blow (C6).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPenta((v) => !v)}
            aria-pressed={showPenta}
            className={`hw-btn min-h-[44px] px-4 text-sm ${
              showPenta ? 'hw-btn-mint' : 'hw-btn-surface'
            }`}
          >
            {showPenta ? 'Showing Pentatonic (5 notes)' : 'Highlight Pentatonic (C–D–E–G–A)'}
          </button>
        </div>

        <PianoBridge
          activeNote={activeNote}
          highlightPentatonic={showPenta}
          onPlayNote={handlePlay}
        />
      </section>

      {/* 3. Kodály Solfa Ladder */}
      <section className="hw-panel space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
            3. Kodály Solfa Ladder (Sing It, Then Play It!)
          </h2>
          <p className="mt-1 text-base text-[var(--hw-ink-muted)]">
            Music teachers around the world use <strong>Do–Re–Mi</strong> syllables and gentle hand shapes so your ear learns every step naturally.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {(['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const).map((letter, idx) => {
            const meta = SOLFA_MAP[letter];
            const event = C_SCALE_EVENTS[idx];
            return (
              <button
                key={letter}
                type="button"
                onClick={() => handlePlay(event.hole, event.direction)}
                className="flex min-h-[120px] flex-col items-center justify-between border-2 border-[var(--hw-ink-outline)] p-3 text-center transition-colors hover:opacity-95"
                style={{
                  borderRadius: '12px',
                  backgroundColor: 'var(--hw-surface-alt)',
                }}
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--hw-ink-outline)] font-display text-base font-bold text-white"
                  style={{ backgroundColor: meta.color, borderRadius: '10px' }}
                >
                  {meta.solfa}
                </span>
                <span className="font-mono-num text-sm font-bold text-[var(--hw-ink)]">
                  {letter} · {event.hole}
                  {event.direction === 'blow' ? '↑' : '↓'}
                </span>
                <span className="text-xs leading-snug text-[var(--hw-ink-muted)]">
                  {meta.handCue}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Chords & Moods (Gordon MLT) */}
      <section className="hw-panel space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
            4. Chords &amp; Musical Moods
          </h2>
          <p className="mt-1 text-base text-[var(--hw-ink-muted)]">
            A chord is three or more notes singing together. Compare bright <strong>Major</strong> chords with cozy, thoughtful <strong>Minor</strong> chords!
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => harmonicaSynth.playChord([261.63, 329.63, 392.0], 1.1)}
            className="hw-btn hw-btn-blow min-h-[96px] flex-col items-start p-4 text-left"
          >
            <span className="font-display text-lg font-bold">C Major Chord (Bright &amp; Sunny)</span>
            <span className="text-sm font-semibold opacity-95">Blow holes 1–2–3 together · C + E + G</span>
          </button>

          <button
            type="button"
            onClick={() => harmonicaSynth.playChord([392.0, 493.88, 587.33], 1.1)}
            className="hw-btn hw-btn-draw min-h-[96px] flex-col items-start p-4 text-left"
          >
            <span className="font-display text-lg font-bold">G Major Chord (Warm &amp; Hopeful)</span>
            <span className="text-sm font-semibold opacity-95">Draw holes 2–3–4 together · G + B + D</span>
          </button>

          <button
            type="button"
            onClick={() => harmonicaSynth.playChord([220.0, 261.63, 329.63], 1.1)}
            className="hw-btn hw-btn-lav min-h-[96px] flex-col items-start p-4 text-left"
          >
            <span className="font-display text-lg font-bold">A Minor Chord (Cozy &amp; Dreamy)</span>
            <span className="text-sm font-semibold opacity-95">A + C + E · notice the gentle mood shift!</span>
          </button>
        </div>
      </section>

      {/* 5. Rhythm Syllables */}
      <section className="hw-panel space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
            5. Rhythm Blocks (Say It, Clap It, Play It!)
          </h2>
          <p className="mt-1 text-base text-[var(--hw-ink-muted)]">
            Every note lasts for a number of beats. Tap any rhythm block to hear its Kodály pulse.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RHYTHM_BLOCKS.map((block) => (
            <button
              key={block.name}
              type="button"
              onClick={() => {
                if (block.taps.length === 0) {
                  harmonicaSynth.playBeatTick(false);
                  return;
                }
                block.taps.forEach((delay) => {
                  window.setTimeout(() => {
                    harmonicaSynth.playNote(4, 'blow', block.duration ?? 0.28);
                  }, delay);
                });
              }}
              className="flex min-h-[126px] flex-col items-start justify-between border-2 border-[var(--hw-ink-outline)] p-4 text-left"
              style={{
                borderRadius: '12px',
                backgroundColor: 'var(--hw-surface-alt)',
              }}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className="font-mono-num text-2xl font-bold text-[var(--hw-ink)]"
                  aria-hidden="true"
                >
                  {block.symbol}
                </span>
                <span
                  className="px-2 py-0.5 text-xs font-bold text-white"
                  style={{ backgroundColor: block.color, borderRadius: '12px' }}
                >
                  {block.syllable}
                </span>
              </div>
              <div>
                <div className="font-display text-base font-bold text-[var(--hw-ink)]">
                  {block.name} · {block.beats} beat{block.beats === 1 ? '' : 's'}
                </div>
                <p className="mt-0.5 text-xs leading-snug text-[var(--hw-ink-muted)]">
                  {block.cue}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
