/**
 * The Keepers' notes' own mark (docs/keeper-notes.md, "What you see"): an
 * eighth note in ink on its Keeper's color. One drawing for the Plaza's
 * canvas (notes-art.ts) and for the prizes' markup (story/notes/prize.ts),
 * round a middle at 0, 0.
 */
export const NOTE_MARK = {
  /** The disc's radius and its ink edge. */
  r: 14.5,
  edge: 2.4,
  /** The note: its head, filled, then its stem and flag, a round 2 px line. */
  head: "M1.2 4A4 3 -20 1 1 -6.4 6.8A4 3 -20 1 1 1.2 4Z",
  stem: "M0.9 4.8V-8Q2 -4 6 -2.6Q7.4 -0.8 5.8 1.6",
  line: 2,
} as const;

/** The mark as markup, its color from the shared scale (never a player's). */
export function noteMarkSvg(color: string) {
  const m = NOTE_MARK;
  return `<svg viewBox="-16 -16 32 32" aria-hidden="true"><circle r="${m.r}" fill="${color}" stroke="var(--ink)" stroke-width="${m.edge}"/><path d="${m.head}" fill="var(--ink)"/><path d="${m.stem}" fill="none" stroke="var(--ink)" stroke-width="${m.line}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
