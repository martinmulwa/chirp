// Developed by MULWA
import type { BreathDirection, LearnerProgress, NavDestination, NoteEvent } from '../types';
import { LearningPathView } from '../components/learn/LearningPathView';

interface LearnMapViewProps {
  progress: LearnerProgress;
  activeNote?: NoteEvent | null;
  onPlayNote?: (hole: number, direction: BreathDirection) => void;
  onOpenLesson: (lessonId: string) => void;
  onNavigate?: (dest: NavDestination) => void;
  onResetUnit?: (unitLessonIds: string[]) => void;
  onResetCourse?: (courseLessonIds: string[]) => void;
}

export function LearnMapView({
  progress,
  activeNote = null,
  onPlayNote,
  onOpenLesson,
  onNavigate,
  onResetUnit,
  onResetCourse,
}: LearnMapViewProps) {
  return (
    <LearningPathView
      progress={progress}
      activeNote={activeNote}
      onPlayNote={onPlayNote ?? (() => {})}
      onOpenLesson={onOpenLesson}
      onNavigate={onNavigate ?? (() => {})}
      onResetUnit={onResetUnit}
      onResetCourse={onResetCourse}
      showRightRail={Boolean(onPlayNote)}
    />
  );
}
