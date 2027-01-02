/**
 * Which of a comic's champions' parts give up pixels when there are too many:
 * those already painted, for the ones about to be (parts-held.ts). A part is
 * painted as fine as its stills need, and its panels draw it from a quarter
 * of that or less: once its stills are painted it can do with what they draw.
 */

/** A part as it is held now. */
export interface HeldPart {
  key: string;
  /** What it takes at its full size, bytes. */
  whole: number;
  /** How much of that size its pixels are, 0 to 1. */
  share: number;
  /** How much its panels draw it from; 0, none of them plays it. */
  played: number;
  /** How soon a still is painted from it again: 0 is now, Infinity never. */
  next: number;
}

/** What a part takes at `share` of its size, bytes. */
export const bytesAt = ({ whole }: Pick<HeldPart, "whole">, share: number) =>
  whole * share * share;

/**
 * How much of its size to hold a part at that is drawn from `share` of it at
 * most. What is small is halved on its way there (shrunk-texture.ts): held at
 * one of those halves, it comes out to the pixel as from its full size, in
 * every panel. Over a half, that would be all of it.
 */
export function heldFor(share: number) {
  if (share <= 0 || share > 0.5) return share;
  return 0.5 ** Math.floor(-Math.log2(share));
}

/**
 * The shares to hold some of `parts` at from now on, by key, so that
 * `coming` bytes more fit within `most`: those whose stills are painted
 * again latest first, and no more of them than it takes. Nothing is ever
 * held at less than its panels draw it from, so it may not be enough.
 */
export function roomMade(
  parts: readonly HeldPart[],
  coming: number,
  most: number,
): Map<string, number> {
  let taken = coming;
  for (const p of parts) taken += bytesAt(p, p.share);
  const given = new Map<string, number>();
  const spare = parts
    .filter(({ next, played, share }) => next > 0 && played < share)
    .sort((a, b) => b.next - a.next);
  for (const part of spare) {
    if (taken <= most) break;
    taken -= bytesAt(part, part.share) - bytesAt(part, part.played);
    given.set(part.key, part.played);
  }
  return given;
}
