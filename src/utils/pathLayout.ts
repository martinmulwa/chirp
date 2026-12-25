/**
 * Pure Duolingo-style winding S-curve offset calculator & sequential unit lock/collapse logic.
 * - Completed units start collapsed (and remain expandable for review/replay).
 * - The first incomplete unit is 'active' and starts expanded.
 * - All units after the active unit are 'locked', stay collapsed, and CANNOT be expanded.
 * Credit: Developed by MULWA.
 */
const WINDING_OFFSETS_PX = [0, 44, 64, 44, 0, -44, -64, -44];

export type UnitStatus = 'completed' | 'active' | 'locked';

export interface UnitLessonSummary {
  level: number;
  lessonIds: string[];
}

export function getWindingOffsetPx(index: number, compact = false): number {
  const base =
    WINDING_OFFSETS_PX[
      ((index % WINDING_OFFSETS_PX.length) + WINDING_OFFSETS_PX.length) % WINDING_OFFSETS_PX.length
    ];
  return compact ? Math.round(base * 0.56) : base;
}

export function getUnitCompletionPct(doneCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((doneCount / totalCount) * 100)));
}

/**
 * Computes sequential unit progression states.
 * The first unit with at least one incomplete lesson is 'active'.
 * Prior units are 'completed'. Later units are 'locked'.
 * If every unit is completed, every unit has status 'completed'.
 */
export function getUnitStatuses(
  units: UnitLessonSummary[],
  completedLessonIds: string[],
): Record<number, UnitStatus> {
  const doneSet = new Set(completedLessonIds);
  const statuses: Record<number, UnitStatus> = {};
  let foundActive = false;

  for (const unit of units) {
    const allDone =
      unit.lessonIds.length > 0 && unit.lessonIds.every((id) => doneSet.has(id));
    if (allDone) {
      statuses[unit.level] = 'completed';
    } else if (!foundActive) {
      statuses[unit.level] = 'active';
      foundActive = true;
    } else {
      statuses[unit.level] = 'locked';
    }
  }

  return statuses;
}

/** Locked units can NEVER be expanded. Completed and active units can be toggled open/closed. */
export function canExpandUnit(status: UnitStatus): boolean {
  return status !== 'locked';
}

/** Default expansion state: only the currently active unit starts open; completed and locked start collapsed. */
export function isUnitExpandedByDefault(status: UnitStatus): boolean {
  return status === 'active';
}
