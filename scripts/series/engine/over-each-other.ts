/**
 * What lies over what in one picture, from the layers it was drawn in: a soft
 * shade that falls on a thing or on somebody, and which of two that overlap is
 * before the other. For check-over.mts.
 */
/** One thing's share of a picture, in the order they were drawn. */
export interface Layer {
  /** Whose it is; none for the place itself: walls, ground, sky. */
  name?: string;
  /** Only a soft shade, not the thing itself. */
  shade?: boolean;
  /** What that shade is meant to fall on, if not on the ground. */
  fallsOn?: string;
  /** How much each spot of the small picture changed, 0 to 255. */
  mask: Uint8Array;
}
/** The small picture is that wide. */
export const SMALL = { width: 270, height: 480, smaller: 4 } as const;
/** A spot is a thing's from this change on, and a shade is seen from this. */
const PAINTED = 10,
  SEEN = 8,
  /** So many small spots are more than an edge. */
  A_SPOT = 6;

export interface OnThing {
  shade: string;
  on: string;
  /** Pixels of the whole picture, and their middle there. */
  pixels: number;
  x: number;
  y: number;
}
export interface Pair {
  behind: string;
  before: string;
  pixels: number;
}
export interface Overlaps {
  onThings: OnThing[];
  pairs: Pair[];
}
const AREA = SMALL.smaller ** 2;

function shadesOnThings(layers: readonly Layer[]): OnThing[] {
  return layers.flatMap((layer, k) => {
    if (!layer.shade) return [];
    const spots = new Map<string, number[]>();
    layer.mask.forEach((much, i) => {
      if (much < SEEN) return;
      const has = ({ shade, mask }: Layer) => !shade && mask[i] >= PAINTED;
      // (What is drawn later hides it there.)
      if (layers.slice(k + 1).some(has)) return;
      const on = layers.slice(0, k).findLast(has)?.name;
      if (!on || on === layer.fallsOn) return;
      spots.set(on, [...(spots.get(on) ?? []), i]);
    });
    return [...spots]
      .filter(([, at]) => at.length > A_SPOT)
      .map(([on, at]) => {
        const middle = (of: (i: number) => number) =>
          Math.round(
            (at.reduce((sum, i) => sum + of(i), 0) / at.length) * SMALL.smaller,
          );
        return {
          ...{ shade: layer.name ?? "a shade", on, pixels: at.length * AREA },
          x: middle((i) => i % SMALL.width),
          y: middle((i) => Math.floor(i / SMALL.width)),
        };
      });
  });
}
function pairsOver(layers: readonly Layer[]): Pair[] {
  const pairs = new Map<string, Pair>();
  const things = layers.filter(({ name, shade }) => name && !shade);
  things.forEach((over, k) => {
    for (const under of things.slice(0, k)) {
      if (under.name === over.name) continue;
      let both = 0;
      over.mask.forEach((much, i) => {
        if (much >= PAINTED && under.mask[i] >= PAINTED) both++;
      });
      if (!both) continue;
      const its = { behind: under.name!, before: over.name! },
        key = `${its.behind} < ${its.before}`,
        sum = (pairs.get(key)?.pixels ?? 0) + both * AREA;
      pairs.set(key, { ...its, pixels: sum });
    }
  });
  return [...pairs.values()];
}
export const overlapsOf = (layers: readonly Layer[]): Overlaps => ({
  onThings: shadesOnThings(layers),
  pairs: pairsOver(layers),
});

/** Sharing less than this many pixels, two only brush each other. */
const TOUCH = 500;
/** How much more of `a` lies over `b` than the other way round. (An arm may
 *  come before what its own body is behind.) */
const over = (pairs: readonly Pair[], a: string, b: string) =>
  pairs.reduce(
    (sum, { behind, before, pixels }) =>
      before === a && behind === b
        ? sum + pixels
        : before === b && behind === a
          ? sum - pixels
          : sum,
    0,
  );
/** Those who were behind something they touch, and come before it in the next
 *  picture. */
export const swapsBetween = (was: readonly Pair[], now: readonly Pair[]) =>
  now.filter(
    ({ before, behind }) =>
      over(now, before, behind) > TOUCH && over(was, before, behind) < -TOUCH,
  );
