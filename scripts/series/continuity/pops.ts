/**
 * What is there, gone or elsewhere from one frame to the next: a patch of the
 * picture that changes at once, though it was still, or changed little, just
 * before and just after. What moves changes in frame after frame.
 */
/** One frame, small and gray, line by line. */
export type Gray = Uint8Array;
export interface Grid {
  wide: number;
  high: number;
}
export interface Pop {
  /** The first frame that has it so. */
  frame: number;
  /** Where, in shares of the picture's width and height. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** How much its worst patch changed, of 255, and how much of the picture
   *  changed with it, 0 to 1. */
  much: number;
  share: number;
}
/** A patch is so many points wide and high, and the next one begins after so
 *  many. */
const PATCH = 6,
  STEP = 3;
/** So much of 255 a patch changes at the least, and so many times as much as
 *  in the frames beside it. */
const CHANGES = 14,
  AS_MUCH = 3;

interface Patches {
  across: number;
  much: Float32Array;
}
function changeOf(was: Gray, now: Gray, { wide, high }: Grid): Patches {
  const across = Math.floor((wide - PATCH) / STEP) + 1,
    down = Math.floor((high - PATCH) / STEP) + 1,
    much = new Float32Array(across * down);
  for (let i = 0; i < much.length; i++) {
    const left = (i % across) * STEP,
      top = Math.floor(i / across) * STEP;
    let sum = 0;
    for (let y = top; y < top + PATCH; y++)
      for (let x = left; x < left + PATCH; x++)
        sum += Math.abs(now[y * wide + x] - was[y * wide + x]);
    much[i] = sum / PATCH ** 2;
  }
  return { across, much };
}
/** Patches that touch, together. */
function groupsOf(patches: ReadonlySet<number>, across: number) {
  const left = new Set(patches),
    groups: number[][] = [];
  for (const first of patches) {
    if (!left.delete(first)) continue;
    const group = [first];
    for (const it of group)
      for (const dy of [-1, 0, 1])
        for (const dx of [-1, 0, 1]) {
          const x = (it % across) + dx,
            beside = it + dy * across + dx;
          if (x >= 0 && x < across && left.delete(beside)) group.push(beside);
        }
    groups.push(group);
  }
  return groups;
}
/** `frames` follow each other, with no cut in them. */
export function popsIn(frames: readonly Gray[], grid: Grid): Pop[] {
  const points = grid.wide * grid.high;
  for (const [i, it] of frames.entries())
    if (it.length !== points)
      throw new Error(`Frame ${i} has ${it.length} points, not ${points}`);
  const changes = frames
    .slice(1)
    .map((now, i) => changeOf(frames[i], now, grid));
  return changes.flatMap(({ across, much }, i) => {
    const before = changes[i - 1]?.much,
      after = changes[i + 1]?.much;
    // (At a shot's ends nobody knows what came before.)
    if (!before || !after) return [];
    const popped = new Set<number>();
    for (const [at, now] of much.entries())
      if (now >= CHANGES && now >= AS_MUCH * Math.max(before[at], after[at]))
        popped.add(at);
    return groupsOf(popped, across).map((group): Pop => {
      const xs = group.map((it) => (it % across) * STEP),
        ys = group.map((it) => Math.floor(it / across) * STEP);
      return {
        frame: i + 1,
        from: {
          x: Math.min(...xs) / grid.wide,
          y: Math.min(...ys) / grid.high,
        },
        to: {
          x: (Math.max(...xs) + PATCH) / grid.wide,
          y: (Math.max(...ys) + PATCH) / grid.high,
        },
        much: Math.max(...group.map((it) => much[it])),
        share: (group.length * STEP ** 2) / points,
      };
    });
  });
}

/** So near each other, in shares of the picture, is one place; so many frames
 *  apart, a thing that comes back (a blink); so often there, a rhythm (a mouth
 *  that speaks). */
const NEAR = 0.07,
  COMES_BACK = 8,
  OFTEN = 4;
const middle = ({ from, to }: Pop) => ({
  x: (from.x + to.x) / 2,
  y: (from.y + to.y) / 2,
});
/** Those that happen once, and the places where it happens again and again:
 *  there it is a face, mostly, and not a fault. */
export function parted(pops: readonly Pop[]) {
  const places: Pop[][] = [];
  for (const pop of pops) {
    const at = middle(pop),
      place = places.find((its) => {
        const last = middle(its.at(-1)!);
        return Math.abs(last.x - at.x) < NEAR && Math.abs(last.y - at.y) < NEAR;
      });
    if (place) place.push(pop);
    else places.push([pop]);
  }
  const again = places.filter(
    (its) =>
      its.length >= OFTEN ||
      its.some(
        ({ frame }, i) =>
          i > 0 &&
          frame > its[i - 1].frame &&
          frame - its[i - 1].frame <= COMES_BACK,
      ),
  );
  return {
    again,
    once: places
      .filter((its) => !again.includes(its))
      .flat()
      .sort((a, b) => a.frame - b.frame),
  };
}
