// Developed by MULWA
import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Brain,
  CheckCircle2,
  Drum,
  Ear,
  Grid3X3,
  Lightbulb,
  ListMusic,
  Play,
  RotateCcw,
  Star,
  Target,
  Volume2,
} from 'lucide-react';
import { harmonicaSynth } from '../audio/harmonicaSynth';
import {
  PRACTICE_DRILLS,
  PRACTICE_TIPS,
  RHYTHM_PATTERNS,
  SKILL_CHALLENGES,
} from '../data/drills';
import { getNoteDetails } from '../data/harmonicaData';
import type {
  BreathDirection,
  DrillCategory,
  DrillDef,
  HarmonicaVisualMode,
  LearnerProgress,
  NoteEvent,
  PracticeTab,
  SkillChallengeDef,
} from '../types';
import { pluralize } from '../utils/format';
import { isNoteMatch } from '../utils/progressStore';
import { DrillRunner } from '../components/music/DrillRunner';
import { HarmonicaStage } from '../components/harmonica/HarmonicaStage';
import { MetronomeWidget } from '../components/music/MetronomeWidget';
import { MusicalStaff } from '../components/music/MusicalStaff';
import { ScribbleSparkle, ScribbleWaveUnderline } from '../components/common/KawaiiDoodles';
import practiceArt from '../assets/images/practice.webp';

type GameTab = 'follow' | 'listen' | 'rhythm' | 'memory' | 'matching' | 'staff-quiz';

interface PracticeGamesViewProps {
  progress: LearnerProgress;
  activeTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  activeNote: NoteEvent | null;
  lastNoteSeq: number;
  exploded: number;
  onExplodedChange: (val: number) => void;
  visualMode: HarmonicaVisualMode;
  onVisualModeChange: (mode: HarmonicaVisualMode) => void;
  selectedDirection: BreathDirection;
  onDirectionChange: (dir: BreathDirection) => void;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  onRecordAttempt: (correct: boolean) => void;
  onWinGame: (game: keyof LearnerProgress['gamesWon'], starsReward: number) => void;
  onCompleteDrill: (drillId: string, starsReward: number, masteryStars?: 1 | 2 | 3) => void;
  onClaimChallenge: (challengeId: string, starsReward: number, xpReward: number) => void;
}

const FOLLOW_SEQS: { name: string; notes: NoteEvent[] }[] = [
  {
    name: 'Morning Steps',
    notes: [
      { hole: 4, direction: 'blow' },
      { hole: 4, direction: 'draw' },
      { hole: 5, direction: 'blow' },
    ],
  },
  {
    name: 'Garden Hop',
    notes: [
      { hole: 4, direction: 'blow' },
      { hole: 5, direction: 'blow' },
      { hole: 6, direction: 'blow' },
      { hole: 5, direction: 'blow' },
    ],
  },
  {
    name: 'Little Wave',
    notes: [
      { hole: 6, direction: 'blow' },
      { hole: 5, direction: 'draw' },
      { hole: 5, direction: 'blow' },
      { hole: 4, direction: 'draw' },
      { hole: 4, direction: 'blow' },
    ],
  },
  {
    name: 'High Sparkle',
    notes: [
      { hole: 6, direction: 'blow' },
      { hole: 7, direction: 'draw' },
      { hole: 7, direction: 'blow' },
      { hole: 7, direction: 'draw' },
      { hole: 6, direction: 'blow' },
    ],
  },
  {
    name: 'C Major Triad Bounce',
    notes: [
      { hole: 4, direction: 'blow' },
      { hole: 5, direction: 'blow' },
      { hole: 6, direction: 'blow' },
      { hole: 7, direction: 'blow' },
      { hole: 6, direction: 'blow' },
      { hole: 5, direction: 'blow' },
      { hole: 4, direction: 'blow' },
    ],
  },
  {
    name: 'Starry Fifths',
    notes: [
      { hole: 1, direction: 'blow' },
      { hole: 3, direction: 'blow' },
      { hole: 4, direction: 'blow' },
      { hole: 6, direction: 'blow' },
    ],
  },
  {
    name: 'Train Whistle',
    notes: [
      { hole: 2, direction: 'draw' },
      { hole: 2, direction: 'blow' },
      { hole: 2, direction: 'draw' },
      { hole: 3, direction: 'draw' },
    ],
  },
  {
    name: 'Cross-Harp Blues Walk',
    notes: [
      { hole: 2, direction: 'draw' },
      { hole: 4, direction: 'blow' },
      { hole: 4, direction: 'draw' },
      { hole: 5, direction: 'draw' },
      { hole: 6, direction: 'blow' },
    ],
  },
  {
    name: '3–4 Draw Hinge',
    notes: [
      { hole: 3, direction: 'draw' },
      { hole: 4, direction: 'draw' },
      { hole: 3, direction: 'draw' },
      { hole: 4, direction: 'draw' },
      { hole: 2, direction: 'draw' },
    ],
  },
  {
    name: 'Dorian Moonwalk',
    notes: [
      { hole: 4, direction: 'draw' },
      { hole: 5, direction: 'draw' },
      { hole: 6, direction: 'draw' },
      { hole: 5, direction: 'draw' },
      { hole: 4, direction: 'draw' },
    ],
  },
];

const LISTEN_POOLS: Record<'easy' | 'mid' | 'all', NoteEvent[]> = {
  easy: [
    { hole: 4, direction: 'blow' },
    { hole: 4, direction: 'draw' },
    { hole: 5, direction: 'blow' },
    { hole: 6, direction: 'blow' },
  ],
  mid: [
    { hole: 4, direction: 'blow' },
    { hole: 4, direction: 'draw' },
    { hole: 5, direction: 'blow' },
    { hole: 5, direction: 'draw' },
    { hole: 6, direction: 'blow' },
    { hole: 6, direction: 'draw' },
    { hole: 7, direction: 'draw' },
    { hole: 7, direction: 'blow' },
  ],
  all: [
    { hole: 1, direction: 'blow' },
    { hole: 2, direction: 'draw' },
    { hole: 4, direction: 'blow' },
    { hole: 4, direction: 'draw' },
    { hole: 5, direction: 'blow' },
    { hole: 6, direction: 'blow' },
    { hole: 7, direction: 'blow' },
    { hole: 8, direction: 'draw' },
    { hole: 9, direction: 'blow' },
    { hole: 10, direction: 'blow' },
  ],
};

const MATCH_PAIRS: { hole: number; direction: BreathDirection; note: string; solfa: string }[] = [
  { hole: 4, direction: 'blow', note: 'C5', solfa: 'Do' },
  { hole: 4, direction: 'draw', note: 'D5', solfa: 'Re' },
  { hole: 5, direction: 'blow', note: 'E5', solfa: 'Mi' },
  { hole: 5, direction: 'draw', note: 'F5', solfa: 'Fa' },
  { hole: 6, direction: 'blow', note: 'G5', solfa: 'Sol' },
];

/**
 * Complete Practice, Drills, Challenges, Tricks & Games Studio:
 * 80 guided drills, 36 skill challenges, 60 tips & pro tricks, 32 rhythm patterns,
 * live metronome, and 6 interactive musical games.
 */
function getChallengeCurrent(ch: SkillChallengeDef, progress: LearnerProgress): number {
  switch (ch.goalType) {
    case 'notes':
      return progress.notesPlayed;
    case 'unique-holes':
      return progress.uniqueHolesPlayed.length;
    case 'blow-draw':
      return Math.min(progress.blowCount, progress.drawCount);
    case 'lessons':
      return progress.completedLessons.length;
    case 'drills':
      return progress.completedDrills.length;
    case 'songs':
      return progress.completedSongs.length;
    case 'games':
      return Object.values(progress.gamesWon).reduce((a, b) => a + b, 0);
    case 'streak':
      return progress.streakDays;
  }
}

export function PracticeGamesView(props: PracticeGamesViewProps) {
  const studioTab = props.activeTab;
  const setStudioTab = props.onTabChange;
  const [drillFilter, setDrillFilter] = useState<'all' | DrillCategory>('all');
  const [tipTopicFilter, setTipTopicFilter] = useState<
    'All' | 'Tricks' | 'Theory' | 'Tone' | 'Breath' | 'Posture' | 'Practice'
  >('All');
  const [activeDrill, setActiveDrill] = useState<DrillDef | null>(null);
  const [gameTab, setGameTab] = useState<GameTab>('follow');

  const filteredDrills =
    drillFilter === 'all'
      ? PRACTICE_DRILLS
      : PRACTICE_DRILLS.filter((d) => d.category === drillFilter);

  const filteredTips =
    tipTopicFilter === 'All'
      ? PRACTICE_TIPS
      : PRACTICE_TIPS.filter((t) => t.topic === tipTopicFilter);

  const openDrill = (drill: DrillDef) => {
    setActiveDrill(drill);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (activeDrill) {
    return (
      <div className="space-y-4 pb-10">
        <h1 className="sr-only">{activeDrill.title} — Practice Drill</h1>
        <DrillRunner
          drill={activeDrill}
          progress={props.progress}
          activeNote={props.activeNote}
          lastNoteSeq={props.lastNoteSeq}
          exploded={props.exploded}
          onExplodedChange={props.onExplodedChange}
          visualMode={props.visualMode}
          onVisualModeChange={props.onVisualModeChange}
          selectedDirection={props.selectedDirection}
          onDirectionChange={props.onDirectionChange}
          onPlayNote={props.onPlayNote}
          onCompleteDrill={props.onCompleteDrill}
          onBack={() => {
            setActiveDrill(null);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Clean Brilliant Practice Banner */}
      <div className="hw-panel-ink overflow-hidden">
        <div className="grid items-center gap-5 p-5 sm:p-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-2.5">
            <div className="inline-flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
                  Practice, Drills &amp; Games
                </h1>
                <ScribbleSparkle size={18} color="#ffb703" />
              </div>
              <ScribbleWaveUnderline width={128} color="#ffb703" className="mt-0.5" />
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span className="font-mono-num text-2xl font-bold text-[var(--hw-ink)]">
                {props.progress.completedDrills.length}/{PRACTICE_DRILLS.length}
              </span>
              <span className="text-sm text-[var(--hw-ink-muted)]">
                {props.progress.completedDrills.length === 1 ? 'drill complete' : 'drills complete'}
              </span>
            </div>
          </div>
          <div className="hw-art-frame aspect-[16/9] max-h-[200px] w-full">
            <img
              src={practiceArt}
              alt="Minimalist kawaii chibi Chirp yellow songbird tapping a foot while playing harmonica beside a wooden metronome"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain p-1"
            />
          </div>
        </div>
      </div>

      {/* Primary Studio Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Practice studio sections">
        {(
          [
            ['drills', `Drills (${PRACTICE_DRILLS.length})`, ListMusic],
            ['challenges', `Challenges & Tricks (${SKILL_CHALLENGES.length})`, Target],
            ['rhythm-lab', `Rhythm (${RHYTHM_PATTERNS.length})`, Drum],
            ['games', 'Games (6)', Brain],
          ] as [PracticeTab, string, typeof ListMusic][]
        ).map(([id, label, Icon]) => {
          const active = studioTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setStudioTab(id);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className={`hw-btn min-h-[44px] px-4 text-sm ${
                active ? 'hw-btn-sun' : 'hw-btn-surface'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. GUIDED DRILLS */}
      {studioTab === 'drills' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" aria-label="Filter drills by focus">
            {(
              [
                ['all', 'All Focus Areas'],
                ['harmonica', 'Harmonica Technique'],
                ['theory', 'Music Theory & Scales'],
                ['ear', 'Ear Training'],
                ['rhythm', 'Rhythm Feel'],
              ] as ['all' | DrillCategory, string][]
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                aria-pressed={drillFilter === cat}
                onClick={() => setDrillFilter(cat)}
                className={`border-2 px-3 py-2 text-xs font-bold ${
                  drillFilter === cat
                    ? 'border-[var(--hw-ink-outline)] bg-[var(--hw-blow)] text-white'
                    : 'border-[var(--hw-border)] bg-[var(--hw-surface)] text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                }`}
                style={{ borderRadius: '10px' }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDrills.map((drill) => {
              const done = props.progress.completedDrills.includes(drill.id);
              return (
                <button
                  key={drill.id}
                  type="button"
                  onClick={() => openDrill(drill)}
                  className="hw-panel flex flex-col justify-between gap-3 p-5 text-left transition-colors hover:border-[var(--hw-ink-outline)]"
                  style={{
                    backgroundColor: done ? 'var(--hw-mint-soft)' : 'var(--hw-surface)',
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="border border-[var(--hw-ink-outline)] px-2 py-0.5 text-xs font-bold text-white"
                        style={{ backgroundColor: drill.color, borderRadius: '12px' }}
                      >
                        {drill.methodTag} · {drill.difficulty}
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--hw-mint)]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Done
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[var(--hw-ink)]">
                      {drill.title}
                    </h2>
                    <p className="text-sm text-[var(--hw-ink-muted)]">{drill.goal}</p>
                  </div>

                  <div className="flex w-full items-center justify-between border-t-2 border-[var(--hw-border)] pt-3 text-xs font-bold text-[var(--hw-ink)]">
                    <span className="font-mono-num">
                      {pluralize(drill.sequence.length, 'note')} · {drill.recommendedBpm} BPM
                    </span>
                    <span className="font-mono-num text-[var(--hw-blow-ink)]">
                      {pluralize(drill.starsReward, 'star')} →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. CHALLENGES & QUICK TIPS */}
      {studioTab === 'challenges' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
              Skill Challenges ({props.progress.completedChallenges.length}/{SKILL_CHALLENGES.length})
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SKILL_CHALLENGES.map((ch) => {
                const current = Math.min(getChallengeCurrent(ch, props.progress), ch.goalTarget);
                const pct = Math.round((current / ch.goalTarget) * 100);
                const claimed = props.progress.completedChallenges.includes(ch.id);
                const ready = current >= ch.goalTarget && !claimed;

                return (
                  <div
                    key={ch.id}
                    className="hw-panel flex flex-col justify-between gap-3 p-5"
                    style={{
                      backgroundColor: claimed
                        ? 'var(--hw-mint-soft)'
                        : ready
                          ? 'var(--hw-sun-soft)'
                          : 'var(--hw-surface)',
                    }}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span style={{ color: ch.color }}>
                          {ch.category} · {ch.difficulty}
                        </span>
                        <span className="font-mono-num text-[var(--hw-ink)]">
                          +{ch.xpReward} XP · {pluralize(ch.starsReward, 'star')}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--hw-ink)]">
                        {ch.title}
                      </h3>
                      <p className="text-sm text-[var(--hw-ink-muted)]">{ch.description}</p>
                      <p className="text-xs font-bold text-[var(--hw-ink)]">Tip: {ch.tip}</p>
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[var(--hw-ink-muted)]">Progress</span>
                        <span className="font-mono-num text-[var(--hw-ink)]">
                          {current} / {ch.goalTarget}
                        </span>
                      </div>
                      <div
                        className="h-2.5 w-full overflow-hidden border-2 border-[var(--hw-ink-outline)]"
                        style={{ borderRadius: '10px', backgroundColor: 'var(--hw-surface-alt)' }}
                      >
                        <div
                          className="h-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: claimed ? 'var(--hw-mint)' : ch.color }}
                        />
                      </div>
                      {claimed ? (
                        <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--hw-mint)]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Completed</span>
                        </div>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => props.onClaimChallenge(ch.id, ch.starsReward, ch.xpReward)}
                          className="hw-btn hw-btn-sun min-h-[42px] w-full text-sm"
                        >
                          Claim {pluralize(ch.starsReward, 'Star')}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-[var(--hw-sun)]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
                  Tips &amp; Pro Tricks ({filteredTips.length})
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5" aria-label="Filter tips and tricks">
                {(['All', 'Tricks', 'Theory', 'Tone', 'Breath', 'Posture', 'Practice'] as const).map(
                  (topic) => (
                    <button
                      key={topic}
                      type="button"
                      aria-pressed={tipTopicFilter === topic}
                      onClick={() => setTipTopicFilter(topic)}
                      className={`cursor-pointer border-[1.5px] px-3 py-1 text-xs font-bold transition-colors ${
                        tipTopicFilter === topic
                          ? 'border-[var(--hw-pink)] bg-[var(--hw-pink-soft)] text-[var(--hw-draw-ink)]'
                          : 'border-[var(--hw-border)] bg-[var(--hw-surface)] text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                      }`}
                      style={{ borderRadius: '10px' }}
                    >
                      {topic}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filteredTips.map((tip) => (
                <article
                  key={tip.id}
                  className="hw-panel space-y-1.5 p-4"
                  style={
                    tip.topic === 'Tricks'
                      ? { backgroundColor: 'var(--hw-sun-soft)', borderColor: 'var(--hw-sun)' }
                      : undefined
                  }
                >
                  <div
                    className="text-xs font-bold"
                    style={{
                      color: tip.topic === 'Tricks' ? 'var(--hw-sun-ink)' : 'var(--hw-blow-ink)',
                    }}
                  >
                    {tip.topic}
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--hw-ink)]">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-[var(--hw-ink-muted)]">{tip.body}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 3. RHYTHM & METRONOME */}
      {studioTab === 'rhythm-lab' && (
        <div className="space-y-6">
          <MetronomeWidget initialBpm={84} />
          <RhythmEchoTrainer
            outfit={props.progress.selectedOutfit}
            onWin={() => props.onWinGame('rhythm', 1)}
          />
        </div>
      )}

      {/* 4. ALL 6 MUSICAL GAMES */}
      {studioTab === 'games' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Musical games">
            {(
              [
                ['follow', 'Follow Notes', ListMusic],
                ['listen', 'Listen & Guess', Ear],
                ['staff-quiz', 'Read the Staff', BookOpen],
                ['rhythm', 'Rhythm Tap', Drum],
                ['memory', 'Memory Echo', Brain],
                ['matching', 'Matching', Grid3X3],
              ] as [GameTab, string, typeof ListMusic][]
            ).map(([id, label, Icon]) => {
              const active = gameTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGameTab(id)}
                  className={`hw-btn min-h-[44px] px-3.5 text-sm ${
                    active ? 'hw-btn-blow' : 'hw-btn-surface'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {gameTab === 'follow' && <FollowNotesGame {...props} />}
          {gameTab === 'listen' && <ListenIdentifyGame {...props} />}
          {gameTab === 'staff-quiz' && (
            <StaffReadQuiz
              progress={props.progress}
              onWin={() => props.onWinGame('theory', 1)}
            />
          )}
          {gameTab === 'rhythm' && (
            <RhythmEchoTrainer
              outfit={props.progress.selectedOutfit}
              onWin={() => props.onWinGame('rhythm', 1)}
            />
          )}
          {gameTab === 'memory' && <MemoryEchoGame {...props} />}
          {gameTab === 'matching' && (
            <MatchingGame onWin={() => props.onWinGame('matching', 1)} />
          )}
        </div>
      )}
    </div>
  );
}

/* 1. Follow the Notes */
function FollowNotesGame({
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
  onWinGame,
}: PracticeGamesViewProps) {
  const [seqIdx, setSeqIdx] = useState(0);
  const [pos, setPos] = useState(0);
  const [won, setWon] = useState(false);

  const currentSeq = FOLLOW_SEQS[seqIdx % FOLLOW_SEQS.length];

  useEffect(() => {
    if (!activeNote || won || lastNoteSeq === 0) return;
    const target = currentSeq.notes[pos];
    if (target && isNoteMatch(activeNote, target)) {
      if (pos + 1 >= currentSeq.notes.length) {
        setWon(true);
        onWinGame('follow', 1);
        harmonicaSynth.playSuccess();
      } else {
        setPos((p) => p + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastNoteSeq]);

  const highlightNotes = useMemo<NoteEvent[]>(() => {
    if (won) return [];
    const target = currentSeq.notes[pos];
    return target ? [target] : [];
  }, [currentSeq, pos, won]);

  const playDemo = () => {
    currentSeq.notes.forEach((n, idx) => {
      window.setTimeout(() => {
        harmonicaSynth.playNote(n.hole, n.direction, 0.45);
      }, idx * 540);
    });
  };

  return (
    <div className="space-y-4">
      <div className="hw-panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="text-sm font-bold text-[var(--hw-ink-muted)]">
            Pattern {seqIdx + 1} of {FOLLOW_SEQS.length} · {currentSeq.name}
          </div>
          <div className="flex flex-wrap gap-2">
            {currentSeq.notes.map((n, idx) => {
              const d = getNoteDetails(n.hole, n.direction);
              const done = won || idx < pos;
              const now = !won && idx === pos;
              return (
                <div
                  key={`${idx}-${n.hole}-${n.direction}`}
                  className={`flex min-w-[56px] flex-col items-center border-2 px-3 py-2 font-mono-num text-sm font-bold ${
                    now
                      ? 'border-[var(--hw-ink-outline)] ring-2 ring-[var(--hw-sun)]'
                      : 'border-[var(--hw-border)]'
                  }`}
                  style={{
                    borderRadius: '12px',
                    backgroundColor: done
                      ? 'var(--hw-mint)'
                      : n.direction === 'blow'
                        ? 'var(--hw-blow-soft)'
                        : 'var(--hw-draw-soft)',
                    color: done
                      ? '#ffffff'
                      : n.direction === 'blow'
                        ? 'var(--hw-blow-ink)'
                        : 'var(--hw-draw-ink)',
                  }}
                >
                  <span>
                    {n.hole}
                    {d.symbol}
                  </span>
                  <span className="text-xs opacity-90">{d.solfa}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={playDemo}
            className="hw-btn hw-btn-lav min-h-[44px] px-4 text-sm"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Hear It</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSeqIdx((i) => (i + 1) % FOLLOW_SEQS.length);
              setPos(0);
              setWon(false);
            }}
            className="hw-btn hw-btn-sun min-h-[44px] px-4 text-sm"
          >
            {won ? 'Next Pattern (+1 star)' : 'Switch Pattern'}
          </button>
        </div>
      </div>

      {won && (
        <div
          className="hw-panel flex items-center gap-3 p-4 animate-hw-pop"
          style={{ backgroundColor: 'var(--hw-mint-soft)' }}
        >
          <CheckCircle2 className="h-6 w-6 text-[var(--hw-mint)]" aria-hidden="true" />
          <span className="font-display text-lg font-bold text-[var(--hw-ink)]">
            Great job! You earned 1 star for playing {currentSeq.name}.
          </span>
        </div>
      )}

      <HarmonicaStage
        finishId={progress.selectedFinish}
        worldId={progress.selectedWorld}
        darkMode={progress.settings.theme === 'dark'}
        simple2DMode={progress.settings.simple2DMode}
        reducedMotion={progress.settings.reducedMotion}
        activeNote={activeNote}
        highlightNotes={highlightNotes}
        exploded={exploded}
        onExplodedChange={onExplodedChange}
        visualMode={visualMode}
        onVisualModeChange={onVisualModeChange}
        selectedDirection={selectedDirection}
        onDirectionChange={onDirectionChange}
        onPlayNote={onPlayNote}
        heightClass="h-[260px] sm:h-[310px]"
      />
    </div>
  );
}

/* 2. Listen & Identify with 3 Difficulty Ranges */
function ListenIdentifyGame({ onWinGame, progress }: PracticeGamesViewProps) {
  const [range, setRange] = useState<'easy' | 'mid' | 'all'>('easy');
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [solved, setSolved] = useState(false);

  const pool = LISTEN_POOLS[range];
  const target = pool[round % pool.length];
  const choices = useMemo(() => {
    const set = new Map<string, NoteEvent>();
    set.set(`${target.hole}-${target.direction}`, target);
    let offset = 1;
    while (set.size < Math.min(4, pool.length)) {
      const candidate = pool[(round + offset) % pool.length];
      set.set(`${candidate.hole}-${candidate.direction}`, candidate);
      offset++;
    }
    return Array.from(set.values()).sort(
      (a, b) => a.hole - b.hole || (a.direction === 'blow' ? -1 : 1),
    );
  }, [pool, round, target]);

  const guess = (note: NoteEvent) => {
    if (isNoteMatch(note, target)) {
      if (!solved) {
        setSolved(true);
        onWinGame('listen', 1);
      }
      harmonicaSynth.playSuccess();
      const d = getNoteDetails(target.hole, target.direction);
      setFeedback({
        ok: true,
        text: `Correct! That was Hole ${d.hole} ${d.direction === 'blow' ? 'Blow' : 'Draw'} (${d.note} · ${d.solfa}).`,
      });
    } else {
      harmonicaSynth.playTryAgain();
      setFeedback({
        ok: false,
        text: 'Not quite — tap Hear Mystery Note again and compare high vs. low!',
      });
    }
  };

  return (
    <div className="hw-panel-ink mx-auto max-w-2xl space-y-5 p-6 text-center">
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
          Listen &amp; Identify
        </h2>
        <p className="text-sm text-[var(--hw-ink-muted)] sm:text-base">
          Hear the mystery note, then match the corresponding channel on the grid.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {(
          [
            ['easy', 'Starter (4–6)'],
            ['mid', 'Growing (4–7)'],
            ['all', 'Explorer (1–10)'],
          ] as ['easy' | 'mid' | 'all', string][]
        ).map(([r, label]) => (
          <button
            key={r}
            type="button"
            aria-pressed={range === r}
            onClick={() => {
              setRange(r);
              setRound(0);
              setSolved(false);
              setFeedback(null);
            }}
            className={`border-2 px-3 py-1.5 text-xs font-bold ${
              range === r
                ? 'border-[var(--hw-ink-outline)] bg-[var(--hw-sun)] text-[#1e2340]'
                : 'border-[var(--hw-border)] bg-[var(--hw-surface)] text-[var(--hw-ink-muted)]'
            }`}
            style={{ borderRadius: '10px' }}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => harmonicaSynth.playNote(target.hole, target.direction, 0.72)}
        className="hw-btn hw-btn-lav min-h-[48px] px-6 text-base"
      >
        <Volume2 className="h-5 w-5" aria-hidden="true" />
        <span>Hear Mystery Note</span>
      </button>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {choices.map((c) => {
          const d = getNoteDetails(c.hole, c.direction);
          return (
            <button
              key={`${c.hole}-${c.direction}`}
              type="button"
              onClick={() => guess(c)}
              className={`hw-btn min-h-[76px] flex-col py-3 ${
                c.direction === 'blow' ? 'hw-btn-blow' : 'hw-btn-draw'
              }`}
            >
              <span className="font-mono-num text-xl font-bold">
                {c.hole}
                {d.symbol}
              </span>
              <span className="text-xs font-semibold">
                {d.note} · {d.solfa}
              </span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className="border-2 px-4 py-3 text-sm font-bold"
          style={{
            borderRadius: '12px',
            borderColor: feedback.ok ? 'var(--hw-mint)' : 'var(--hw-draw)',
            backgroundColor: feedback.ok ? 'var(--hw-mint-soft)' : 'var(--hw-draw-soft)',
          }}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => {
            setRound((r) => r + 1);
            setSolved(false);
            setFeedback(null);
          }}
          className="hw-btn hw-btn-sun min-h-[44px] px-5 text-sm"
        >
          {solved ? 'Next Mystery Note (+1 star)' : 'Try Another Note'}
        </button>
      </div>
    </div>
  );
}

/* 3. Read the Staff Quiz */
function StaffReadQuiz({
  progress,
  onWin,
}: {
  progress: LearnerProgress;
  onWin: () => void;
}) {
  const pool = LISTEN_POOLS.mid;
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const target = pool[round % pool.length];
  const choices = useMemo(() => {
    const map = new Map<string, NoteEvent>();
    map.set(`${target.hole}-${target.direction}`, target);
    let offset = 1;
    while (map.size < 4) {
      const c = pool[(round + offset * 2) % pool.length];
      map.set(`${c.hole}-${c.direction}`, c);
      offset++;
    }
    return Array.from(map.values()).sort(
      (a, b) => a.hole - b.hole || (a.direction === 'blow' ? -1 : 1),
    );
  }, [pool, round, target]);

  const check = (choice: NoteEvent) => {
    const d = getNoteDetails(target.hole, target.direction);
    if (isNoteMatch(choice, target)) {
      if (!solved) {
        setSolved(true);
        onWin();
      }
      harmonicaSynth.playNote(target.hole, target.direction, 0.55);
      harmonicaSynth.playSuccess();
      setFeedback(`Spot on! That note is ${d.note} (${d.solfa}) — Hole ${d.hole} ${d.direction === 'blow' ? 'Blow' : 'Draw'}.`);
    } else {
      harmonicaSynth.playTryAgain();
      setFeedback('Almost! Remember the bottom line is E4, middle line is B4, top line is F5.');
    }
  };

  return (
    <div className="hw-panel-ink mx-auto max-w-2xl space-y-4 p-6 text-center">
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
          Read the Staff Challenge
        </h2>
        <p className="mt-1 text-sm text-[var(--hw-ink-muted)]">
          Which hole matches this mystery note on the treble staff?
        </p>
      </div>

      <div
        className="border-2 border-[var(--hw-border)] p-3"
        style={{ borderRadius: '12px', backgroundColor: 'var(--hw-surface-alt)' }}
      >
        <MusicalStaff
          notes={[target]}
          hideLabels={!solved}
          onNoteClick={(h, d) => harmonicaSynth.playNote(h, d, 0.5)}
          title="Mystery Staff Note"
          compact
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {choices.map((c) => {
          const d = getNoteDetails(c.hole, c.direction);
          return (
            <button
              key={`${c.hole}-${c.direction}`}
              type="button"
              onClick={() => check(c)}
              className={`hw-btn min-h-[68px] flex-col ${
                c.direction === 'blow' ? 'hw-btn-blow' : 'hw-btn-draw'
              }`}
            >
              <span className="font-mono-num text-lg font-bold">
                {c.hole}
                {d.symbol}
              </span>
              <span className="text-xs font-semibold">
                {d.note} · {d.solfa}
              </span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <p className="text-sm font-bold text-[var(--hw-ink)]">{feedback}</p>
      )}

      <button
        type="button"
        onClick={() => {
          setRound((r) => r + 1);
          setSolved(false);
          setFeedback(null);
        }}
        className="hw-btn hw-btn-sun min-h-[44px] px-5 text-sm"
      >
        {solved ? 'Next Staff Note (+1 star)' : 'Skip Note'}
      </button>
    </div>
  );
}

/* 4. Gordon MLT Major vs Minor Mood Quiz */
function ChordMoodQuiz({ onWin }: { onWin: () => void }) {
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isMajor = round % 2 === 0;
  const playMood = () => {
    harmonicaSynth.playChord(
      isMajor ? [261.63, 329.63, 392.0] : [220.0, 261.63, 329.63],
      1.05,
    );
  };

  const pick = (guessMajor: boolean) => {
    if (guessMajor === isMajor) {
      if (!solved) {
        setSolved(true);
        onWin();
      }
      harmonicaSynth.playSuccess();
      setFeedback(
        isMajor
          ? 'Yes! That sounded bright and sunny — a Major chord!'
          : 'Yes! That sounded cozy and thoughtful — a Minor chord!',
      );
    } else {
      harmonicaSynth.playTryAgain();
      setFeedback('Listen once more: Major feels sunny, Minor feels calm or dreamy.');
    }
  };

  return (
    <div className="hw-panel mx-auto max-w-2xl space-y-4 p-6 text-center">
      <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
        Mood Ears: Major or Minor?
      </h2>
      <p className="text-base text-[var(--hw-ink-muted)]">
        Listen to the mystery chord and decide if it sounds bright (Major) or cozy/dreamy (Minor).
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={playMood}
          className="hw-btn hw-btn-lav min-h-[46px] px-5 text-base"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>Hear Mystery Chord</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => pick(true)}
          className="hw-btn hw-btn-sun min-h-[60px] text-base"
        >
          Sunny &amp; Bright (Major)
        </button>
        <button
          type="button"
          onClick={() => pick(false)}
          className="hw-btn hw-btn-surface min-h-[60px] text-base"
        >
          Cozy &amp; Dreamy (Minor)
        </button>
      </div>

      {feedback && (
        <p className="text-sm font-bold text-[var(--hw-ink)]">{feedback}</p>
      )}

      {solved && (
        <button
          type="button"
          onClick={() => {
            setRound((r) => r + 1);
            setSolved(false);
            setFeedback(null);
          }}
          className="hw-btn hw-btn-mint min-h-[44px] px-5 text-sm"
        >
          Next Chord (+1 star)
        </button>
      )}
    </div>
  );
}

/* 5. Kodály / Orff Rhythm Echo Trainer (8 progressive patterns!) */
function RhythmEchoTrainer({
  onWin,
  outfit,
}: {
  onWin: () => void;
  outfit: LearnerProgress['selectedOutfit'];
}) {
  const [patternIdx, setPatternIdx] = useState(0);
  const [playingDemo, setPlayingDemo] = useState(false);
  const [activeItemIdx, setActiveItemIdx] = useState<number | null>(null);
  const [userSeq, setUserSeq] = useState<('play' | 'rest')[]>([]);
  const [won, setWon] = useState(false);
  const [message, setMessage] = useState('Tap Listen first, say the words aloud, then tap Play Note or Rest!');

  const pattern = RHYTHM_PATTERNS[patternIdx % RHYTHM_PATTERNS.length];

  const expectedUnits = useMemo<('play' | 'rest')[]>(() => {
    const out: ('play' | 'rest')[] = [];
    pattern.items.forEach((it) => {
      if (it.isRest) out.push('rest');
      else it.taps.forEach(() => out.push('play'));
    });
    return out;
  }, [pattern]);

  const playDemo = () => {
    if (playingDemo) return;
    setPlayingDemo(true);
    setUserSeq([]);
    setWon(false);
    const beatMs = Math.round(60000 / pattern.bpm);
    let elapsedBeats = 0;

    pattern.items.forEach((it, idx) => {
      const itemStartMs = elapsedBeats * beatMs;
      window.setTimeout(() => setActiveItemIdx(idx), itemStartMs);
      if (!it.isRest) {
        it.taps.forEach((offset) => {
          window.setTimeout(() => {
            harmonicaSynth.playBeatTick(idx === 0 && offset === 0);
          }, (elapsedBeats + offset) * beatMs);
        });
      }
      elapsedBeats += it.beats;
    });

    window.setTimeout(() => {
      setActiveItemIdx(null);
      setPlayingDemo(false);
    }, elapsedBeats * beatMs + 220);
  };

  const handlePad = (val: 'play' | 'rest') => {
    if (playingDemo || won) return;
    if (val === 'play') harmonicaSynth.playNote(4, 'blow', 0.24);
    else harmonicaSynth.playBeatTick(false);
    const next = [...userSeq, val];
    const checkIdx = next.length - 1;
    if (expectedUnits[checkIdx] !== val) {
      harmonicaSynth.playTryAgain();
      setUserSeq([]);
      setMessage('Good try! Listen to the rhythm words once more and start from beat 1.');
      return;
    }
    setUserSeq(next);
    if (next.length === expectedUnits.length) {
      setWon(true);
      onWin();
      harmonicaSynth.playSuccess();
      setMessage(`Awesome rhythm! You nailed "${pattern.name}".`);
    } else {
      setMessage(`${expectedUnits.length - next.length} tap${expectedUnits.length - next.length === 1 ? '' : 's'} left — keep the steady pulse!`);
    }
  };

  return (
    <div className="hw-panel-ink space-y-5 p-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
          Rhythm Echo {patternIdx + 1}/{RHYTHM_PATTERNS.length}: {pattern.name}
        </h2>
        <p className="mt-0.5 text-sm text-[var(--hw-ink-muted)] sm:text-base">
          Say aloud: <strong>&ldquo;{pattern.speechPhrase}&rdquo;</strong> · {pattern.meter}/4 meter · {pattern.difficulty}
        </p>
      </div>

      {/* Kodály Syllable Blocks */}
      <div className="flex flex-wrap justify-center gap-3">
        {pattern.items.map((it, idx) => {
          const lit = activeItemIdx === idx;
          return (
            <div
              key={idx}
              className={`flex min-h-[76px] flex-col items-center justify-center border-2 px-4 py-2 font-display font-bold ${
                lit ? 'border-[var(--hw-ink-outline)]' : 'border-[var(--hw-border)]'
              }`}
              style={{
                minWidth: it.beats === 2 ? '132px' : '82px',
                borderRadius: '12px',
                backgroundColor: lit
                  ? 'var(--hw-sun)'
                  : it.isRest
                    ? 'var(--hw-surface-alt)'
                    : 'var(--hw-blow-soft)',
                color: lit ? '#1e2340' : 'var(--hw-ink)',
              }}
            >
              <span className="text-xl">{it.syllable}</span>
              <span className="font-mono-num text-xs text-[var(--hw-ink-muted)]">
                {it.isRest ? 'Quiet!' : pluralize(it.taps.length, 'tap')}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-center text-sm font-bold text-[var(--hw-ink-muted)]">
        {message} ({userSeq.length}/{expectedUnits.length})
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={playDemo}
          disabled={playingDemo}
          className="hw-btn hw-btn-lav min-h-[48px] px-5 text-sm"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>Listen</span>
        </button>
        <button
          type="button"
          onClick={() => handlePad('play')}
          className="hw-btn hw-btn-blow min-h-[48px] px-6 text-base"
        >
          ♪ Play Note
        </button>
        <button
          type="button"
          onClick={() => handlePad('rest')}
          className="hw-btn hw-btn-surface min-h-[48px] px-6 text-base"
        >
          — Rest (Shh)
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 border-t-2 border-[var(--hw-border)] pt-4">
        {won && (
          <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[var(--hw-mint)]">
            <Star className="h-5 w-5 fill-[var(--hw-sun)] text-[var(--hw-ink-outline)]" aria-hidden="true" />
            Earned 1 star!
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            setPatternIdx((i) => (i + 1) % RHYTHM_PATTERNS.length);
            setUserSeq([]);
            setWon(false);
            setMessage('Tap Listen first, say the words aloud, then tap Play Note or Rest!');
          }}
          className="hw-btn hw-btn-sun min-h-[44px] px-5 text-sm"
        >
          Next Rhythm Pattern
        </button>
      </div>
    </div>
  );
}

/* 6. Memory Echo */
function MemoryEchoGame({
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
  onWinGame,
}: PracticeGamesViewProps) {
  const pool: NoteEvent[] = [
    { hole: 4, direction: 'blow' },
    { hole: 4, direction: 'draw' },
    { hole: 5, direction: 'blow' },
    { hole: 6, direction: 'blow' },
  ];
  const [round, setRound] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pos, setPos] = useState(0);
  const [won, setWon] = useState(false);
  const [status, setStatus] = useState('Press Show & Play to watch and hear the melody!');

  const sequence = useMemo<NoteEvent[]>(() => {
    const len = Math.min(3 + Math.floor(round / 2), 6);
    const seq: NoteEvent[] = [];
    for (let i = 0; i < len; i++) {
      seq.push(pool[(round * 3 + i * 2) % pool.length]);
    }
    return seq;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const showAndPlay = () => {
    setRevealed(true);
    setPos(0);
    setWon(false);
    setStatus('Watch and hear every note inside your mind…');
    sequence.forEach((n, idx) => {
      window.setTimeout(() => {
        harmonicaSynth.playNote(n.hole, n.direction, 0.45);
      }, idx * 550);
    });
    window.setTimeout(() => {
      setRevealed(false);
      setStatus('Now echo it back from memory on the harmonica!');
    }, sequence.length * 550 + 480);
  };

  useEffect(() => {
    if (!activeNote || revealed || won || lastNoteSeq === 0) return;
    const expected = sequence[pos];
    if (!expected) return;
    if (isNoteMatch(activeNote, expected)) {
      if (pos + 1 >= sequence.length) {
        setWon(true);
        setRevealed(true);
        setStatus('Amazing memory! You echoed the entire tune!');
        onWinGame('memory', 2);
        harmonicaSynth.playSuccess();
      } else {
        setPos((p) => p + 1);
        const left = sequence.length - (pos + 1);
        setStatus(`Nice! ${pluralize(left, 'note')} left.`);
      }
    } else {
      setPos(0);
      harmonicaSynth.playTryAgain();
      setStatus('Starting back at note 1 — tap Show & Play anytime to hear it again.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastNoteSeq]);

  return (
    <div className="space-y-4">
      <div className="hw-panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="text-sm font-bold text-[var(--hw-ink-muted)]">
            Memory Round {round + 1} · {pluralize(sequence.length, 'note')}
          </div>
          <div className="flex flex-wrap gap-2">
            {sequence.map((n, idx) => {
              const d = getNoteDetails(n.hole, n.direction);
              const show = revealed || idx < pos || won;
              return (
                <div
                  key={idx}
                  className="flex h-14 w-14 flex-col items-center justify-center border-2 border-[var(--hw-ink-outline)] font-mono-num text-sm font-bold"
                  style={{
                    borderRadius: '12px',
                    backgroundColor:
                      idx < pos || won
                        ? 'var(--hw-mint)'
                        : show
                          ? 'var(--hw-sun-soft)'
                          : 'var(--hw-surface-alt)',
                    color: idx < pos || won ? '#ffffff' : 'var(--hw-ink)',
                  }}
                >
                  {show ? `${n.hole}${d.symbol}` : '?'}
                </div>
              );
            })}
          </div>
          <p className="text-sm font-semibold text-[var(--hw-ink-muted)]">{status}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={showAndPlay}
            className="hw-btn hw-btn-lav min-h-[44px] px-4 text-sm"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Show &amp; Play</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRound((r) => r + 1);
              setPos(0);
              setWon(false);
              setRevealed(false);
              setStatus('Press Show & Play to hear the new melody!');
            }}
            className="hw-btn hw-btn-sun min-h-[44px] px-4 text-sm"
          >
            {won ? 'Next Round (+2 stars)' : 'New Tune'}
          </button>
        </div>
      </div>

      <HarmonicaStage
        finishId={progress.selectedFinish}
        worldId={progress.selectedWorld}
        darkMode={progress.settings.theme === 'dark'}
        simple2DMode={progress.settings.simple2DMode}
        reducedMotion={progress.settings.reducedMotion}
        activeNote={activeNote}
        highlightNotes={revealed ? sequence : []}
        exploded={exploded}
        onExplodedChange={onExplodedChange}
        visualMode={visualMode}
        onVisualModeChange={onVisualModeChange}
        selectedDirection={selectedDirection}
        onDirectionChange={onDirectionChange}
        onPlayNote={onPlayNote}
        heightClass="h-[260px] sm:h-[310px]"
      />
    </div>
  );
}

/* 7. Musical Matching (Note Names OR Solfa!) */
function MatchingGame({ onWin }: { onWin: () => void }) {
  const [mode, setMode] = useState<'notes' | 'solfa'>('notes');
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [mistake, setMistake] = useState(false);

  const rightOrder = useMemo(() => [3, 0, 4, 2, 1], []);

  const pickRight = (pairIndex: number) => {
    if (selectedLeft === null || matched.includes(pairIndex)) return;
    if (selectedLeft === pairIndex) {
      const next = [...matched, pairIndex];
      setMatched(next);
      setSelectedLeft(null);
      setMistake(false);
      harmonicaSynth.playNote(MATCH_PAIRS[pairIndex].hole, MATCH_PAIRS[pairIndex].direction, 0.45);
      if (next.length === MATCH_PAIRS.length) {
        onWin();
        harmonicaSynth.playSuccess();
      }
    } else {
      setMistake(true);
      harmonicaSynth.playTryAgain();
    }
  };

  return (
    <div className="hw-panel-ink mx-auto max-w-2xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
            Match Holes to {mode === 'notes' ? 'Note Names' : 'Solfa (Do–Re–Mi)'}
          </h2>
          <p className="text-sm text-[var(--hw-ink-muted)]">
            Tap a hole tab on the left to hear it, then tap its matching card on the right.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === 'notes' ? 'solfa' : 'notes'));
              setMatched([]);
              setSelectedLeft(null);
              setMistake(false);
            }}
            className="hw-btn hw-btn-lav min-h-[40px] px-3 text-xs"
          >
            Mode: {mode === 'notes' ? 'Note Names' : 'Solfa'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMatched([]);
              setSelectedLeft(null);
              setMistake(false);
            }}
            className="hw-btn hw-btn-surface min-h-[40px] px-3 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2.5">
          {MATCH_PAIRS.map((p, idx) => {
            const done = matched.includes(idx);
            const selected = selectedLeft === idx;
            return (
              <button
                key={`left-${idx}`}
                type="button"
                disabled={done}
                onClick={() => {
                  setSelectedLeft(idx);
                  setMistake(false);
                  harmonicaSynth.playNote(p.hole, p.direction, 0.45);
                }}
                className={`hw-btn min-h-[48px] w-full font-mono-num text-base ${
                  done
                    ? 'hw-btn-mint'
                    : selected
                      ? 'hw-btn-sun'
                      : p.direction === 'blow'
                        ? 'hw-btn-blow'
                        : 'hw-btn-draw'
                }`}
              >
                {p.hole}
                {p.direction === 'blow' ? '↑ Blow' : '↓ Draw'}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightOrder.map((pairIdx) => {
            const p = MATCH_PAIRS[pairIdx];
            const done = matched.includes(pairIdx);
            return (
              <button
                key={`right-${pairIdx}`}
                type="button"
                disabled={done}
                onClick={() => pickRight(pairIdx)}
                className={`hw-btn min-h-[48px] w-full font-mono-num text-base ${
                  done ? 'hw-btn-mint' : 'hw-btn-surface'
                }`}
              >
                {mode === 'notes' ? `Note ${p.note}` : p.solfa}
              </button>
            );
          })}
        </div>
      </div>

      {mistake && (
        <p className="text-center text-sm font-bold text-[var(--hw-draw-ink)]">
          Not a match yet — remember 4 Blow is C5 (Do) and each breath walks up one step!
        </p>
      )}

      {matched.length === MATCH_PAIRS.length && (
        <div className="text-center font-display text-xl font-bold text-[var(--hw-mint)]">
          All matched! You earned 1 star!
        </div>
      )}
    </div>
  );
}
