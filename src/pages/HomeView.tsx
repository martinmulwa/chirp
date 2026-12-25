// Developed by MULWA
import type {
  BreathDirection,
  HarmonicaVisualMode,
  LearnerProgress,
  NavDestination,
  NoteEvent,
} from '../types';
import { LearningPathView } from '../components/learn/LearningPathView';

interface HomeViewProps {
  progress: LearnerProgress;
  activeNote: NoteEvent | null;
  exploded?: number;
  onExplodedChange?: (val: number) => void;
  visualMode?: HarmonicaVisualMode;
  onVisualModeChange?: (mode: HarmonicaVisualMode) => void;
  selectedDirection?: BreathDirection;
  onDirectionChange?: (dir: BreathDirection) => void;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  onNavigate: (dest: NavDestination) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenSong: (songId: string) => void;
  onResetUnit?: (unitLessonIds: string[]) => void;
  onResetCourse?: (courseLessonIds: string[]) => void;
  initialCourseId?: import('../types').CourseId | null;
}

export function HomeView({
  progress,
  activeNote,
  onPlayNote,
  onNavigate,
  onOpenLesson,
  onOpenSong,
  onResetUnit,
  onResetCourse,
  initialCourseId = null,
}: HomeViewProps) {
  return (
    <LearningPathView
      progress={progress}
      activeNote={activeNote}
      onPlayNote={onPlayNote}
      onOpenLesson={onOpenLesson}
      onNavigate={onNavigate}
      onOpenSong={onOpenSong}
      onResetUnit={onResetUnit}
      onResetCourse={onResetCourse}
      initialCourseId={initialCourseId}
      showRightRail
    />
  );
}
