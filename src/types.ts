// Developed by MULWA
export type BreathDirection = 'blow' | 'draw';

export type NavDestination =
  | 'home'
  | 'learn'
  | 'practice'
  | 'theory'
  | 'songs'
  | 'play'
  | 'progress'
  | 'settings';

export type PracticeTab = 'drills' | 'challenges' | 'rhythm-lab' | 'games';

export type HarmonicaVisualMode = 'holes' | 'notes' | 'solfa' | 'colors';

export type WorldId =
  | 'music-garden'
  | 'melody-island'
  | 'rainbow-studio'
  | 'space-jam'
  | 'underwater-orchestra';

export type FinishId =
  | 'classic-pearwood'
  | 'coral-pop'
  | 'mint-cloud'
  | 'sky-sailor'
  | 'starlight-gold'
  | 'berry-jam';

export type OutfitId =
  | 'none'
  | 'captain-hat'
  | 'star-crown'
  | 'flower-garland'
  | 'studio-headphones'
  | 'bow-tie';

export type MascotMood =
  | 'happy'
  | 'waving'
  | 'listening'
  | 'celebrating'
  | 'encouraging';

export interface NoteEvent {
  hole: number; // 1..10
  direction: BreathDirection;
}

export interface HarmonicaHoleInfo {
  hole: number;
  blowNote: string;
  blowLabel: string;
  blowFreq: number;
  blowColor: string;
  drawNote: string;
  drawLabel: string;
  drawFreq: number;
  drawColor: string;
  octaveZone: 'low' | 'mid' | 'high';
  beginnerTip: string;
}

export interface HarmonicaFinish {
  id: FinishId;
  name: string;
  description: string;
  combColor: string;
  coverTint: string;
  coverMetalness: number;
  coverRoughness: number;
  accentColor: string;
  unlockStars: number;
}

export interface WorldTheme {
  id: WorldId;
  name: string;
  shortDesc: string;
  accent: string;
  lightBgHex: string;
  darkBgHex: string;
  fogLightHex: string;
  fogDarkHex: string;
  unlockStars: number;
}

export interface MascotOutfit {
  id: OutfitId;
  name: string;
  unlockStars: number;
}

export interface StickerItem {
  id: string;
  name: string;
  color: string;
  unlockRule: string;
  unlockStars: number;
}

export interface LearnerRank {
  id: string;
  title: string;
  minXp: number;
  color: string;
}

export type LessonTaskType =
  | 'play-sequence'
  | 'play-note-count'
  | 'explore-exploded'
  | 'pick-answer'
  | 'compare-pitch';

export interface LessonStep {
  id: string;
  title: string;
  instruction: string;
  mascotLine: string;
  mascotMood: MascotMood;
  stageTag?: 'Warm-up' | 'Concept' | 'Play' | 'Ear' | 'Challenge';
  highlightNotes?: NoteEvent[];
  explodedHint?: number;
  task?:
    | {
        type: 'play-sequence';
        sequence: NoteEvent[];
        prompt: string;
      }
    | {
        type: 'play-note-count';
        target: NoteEvent;
        count: number;
        prompt: string;
      }
    | {
        type: 'explore-exploded';
        minExplode: number;
        prompt: string;
      }
    | {
        type: 'pick-answer';
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }
    | {
        type: 'compare-pitch';
        first: NoteEvent;
        second: NoteEvent;
        answer: 'higher' | 'lower';
        prompt: string;
      };
}

export type CourseId =
  | 'first-breaths'
  | 'melody-maker'
  | 'blues-expression'
  | 'master-musician';

export type TeachingMethod =
  | 'Kodály'
  | 'Orff'
  | 'Dalcroze'
  | 'Suzuki'
  | 'Gordon'
  | 'Technique';

export interface CourseInfo {
  id: CourseId;
  order: number;
  title: string;
  shortTitle: string;
  tier: 'Beginner' | 'Elementary' | 'Intermediate' | 'Expert';
  description: string;
  theoryFocus: string;
  accent: string;
  softBg: string;
  inkColor: string;
  unitLevels: number[];
}

export interface Lesson {
  id: string;
  courseId: CourseId;
  level: number;
  order: number;
  title: string;
  shortTitle: string;
  summary: string;
  objective: string;
  durationMinutes: number;
  starsReward: number;
  teachingMethod?: TeachingMethod;
  theorySpotlight?: string;
  funFact?: string;
  proTip?: string;
  challengePrompt?: string;
  steps: LessonStep[];
}

export interface LevelInfo {
  level: number;
  courseId: CourseId;
  title: string;
  subtitle: string;
  theoryBadge: string;
  color: string;
  landmark: string;
  worldId: WorldId;
}

export interface SongNoteStep {
  hole: number;
  direction: BreathDirection;
  beats: number;
  lyric?: string;
}

export interface Song {
  id: string;
  title: string;
  composer: string;
  level: 1 | 2 | 3 | 4;
  bpm: number;
  description: string;
  introTip: string;
  starsReward: number;
  color: string;
  notes: SongNoteStep[];
}

export type DrillCategory =
  | 'harmonica'
  | 'theory'
  | 'ear'
  | 'rhythm';

export interface DrillDef {
  id: string;
  title: string;
  category: DrillCategory;
  difficulty: 'Starter' | 'Growing' | 'Explorer' | 'Pro';
  goal: string;
  methodTag: TeachingMethod;
  tip: string;
  recommendedBpm: number;
  starsReward: number;
  color: string;
  sequence: NoteEvent[];
  repeats?: number;
}

export interface SkillChallengeDef {
  id: string;
  title: string;
  category: 'Breath' | 'Speed' | 'Ear' | 'Range' | 'Songcraft';
  difficulty: 'Starter' | 'Growing' | 'Explorer' | 'Pro';
  description: string;
  tip: string;
  xpReward: number;
  starsReward: number;
  color: string;
  goalType:
    | 'notes'
    | 'unique-holes'
    | 'blow-draw'
    | 'lessons'
    | 'drills'
    | 'songs'
    | 'games'
    | 'streak';
  goalTarget: number;
}

export interface HarmonicaTipDef {
  id: string;
  title: string;
  body: string;
  topic: 'Posture' | 'Breath' | 'Tone' | 'Theory' | 'Practice' | 'Tricks';
}

export interface RhythmBeatItem {
  syllable: 'Ta' | 'Ti-Ti' | 'Ta-a' | 'Shh';
  beats: number;
  taps: number[]; // fractional offsets inside this item (0..beats)
  isRest?: boolean;
}

export interface RhythmPattern {
  id: string;
  name: string;
  speechPhrase: string;
  difficulty: 'Starter' | 'Growing' | 'Explorer';
  meter: 3 | 4;
  bpm: number;
  items: RhythmBeatItem[];
}

export interface RecordedNote {
  hole: number;
  direction: BreathDirection;
  offsetMs: number;
}

export interface SavedMelody {
  id: string;
  name: string;
  createdAt: string;
  notes: RecordedNote[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  sfxEnabled: boolean;
  musicEnabled: boolean;
  masterVolume: number; // 0..1
  simple2DMode: boolean;
  reducedMotion: boolean;
  largeText: boolean;
  highContrast: boolean;
}

export type AchievementIcon =
  | 'note'
  | 'compass'
  | 'wind'
  | 'music'
  | 'drum'
  | 'trophy'
  | 'brain'
  | 'globe'
  | 'flame'
  | 'target'
  | 'star'
  | 'award'
  | 'headphones'
  | 'book'
  | 'layers'
  | 'zap';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  color: string;
  icon: AchievementIcon;
}

export interface LearnerProgress {
  welcomed: boolean;
  stars: number;
  xp: number;
  streakDays: number;
  lastPracticeDate: string;
  notesPlayed: number;
  blowCount: number;
  drawCount: number;
  uniqueHolesPlayed: number[];
  completedLessons: string[];
  completedSongs: string[];
  completedDrills: string[];
  completedChallenges: string[];
  lessonStars: Record<string, number>;
  songStars: Record<string, number>;
  drillStars: Record<string, number>;
  totalAttempts: number;
  correctAttempts: number;
  currentNoteStreak: number;
  bestNoteStreak: number;
  gamesWon: {
    follow: number;
    listen: number;
    rhythm: number;
    memory: number;
    matching: number;
    theory: number;
  };
  achievements: string[];
  selectedFinish: FinishId;
  selectedWorld: WorldId;
  selectedOutfit: OutfitId;
  dailyDate: string;
  dailyActions: number;
  practiceMinutesToday: number;
  savedMelodies: SavedMelody[];
  settings: AppSettings;
}
