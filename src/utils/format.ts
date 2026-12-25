/**
 * Singular/plural formatting helpers so counts always read naturally
 * (e.g. "1 star", "2 stars", "1 trophy", "0 trophies").
 * Credit: Developed by MULWA.
 */
export function pluralize(count: number, singular: string, plural?: string): string {
  const form = count === 1 ? singular : (plural ?? `${singular}s`);
  return `${count} ${form}`;
}

export function pluralWord(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}
