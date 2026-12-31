/**
 * How a raincoat lies on who wears it: held at the neck, its hem goes where hips,
 * feet and floor send it. A few poses, taken from the cloth that was measured
 * in Blender (its rules page, renders/cloth/rules.png), and all between them.
 * Pyranda's is what was measured; a shorter or a longer one is the same shape,
 * so much shorter or longer from the neck on. In the body's own art units; from
 * the side it faces left.
 */
import { clamp, mix } from "../../../engine/time";
import type { Actor } from "./roof-actors";

type At = readonly [x: number, y: number];
export interface CoatShape {
  /** Its two edges from the neck to the hem, and the hem between their ends:
   *  from the side its front first, else from the viewer's left. */
  first: readonly At[];
  hem: readonly At[];
  last: readonly At[];
  /** Two or three calm folds, each from where it is deepest. */
  folds: readonly (readonly At[])[];
  /** Its hood lies on the nape, out of sight behind the head. */
  hoodless?: boolean;
}

/** 1. A bell from the shoulders, its folds upright. */
const HANGS: CoatShape = {
  first: [
    [86, 107],
    [77, 121],
    [72.5, 138],
    [67, 160],
  ],
  hem: [
    [67, 160],
    [84, 165],
    [101, 166],
    [119, 164.5],
    [136, 160],
  ],
  last: [
    [117, 107],
    [126, 121],
    [131, 138],
    [136, 160],
  ],
  folds: [
    [
      [99, 116],
      [97, 134],
      [94, 152],
    ],
    [
      [112, 120],
      [116, 136],
      [118, 153],
    ],
    [
      [122, 130],
      [127, 142],
      [130, 154],
    ],
  ],
};
/** 2. It drapes over the lap, up a little over the knees, and its hem crosses
 *  the shins: both feet come out in front, soles up. Behind, it lies on the
 *  tail's root and falls to both its sides. No corner stands off: the hem goes
 *  round into both edges. */
const SITS: CoatShape = {
  first: [
    [86, 107],
    [76, 118],
    [70.5, 128],
    [71.5, 139.5],
  ],
  hem: [
    [71.5, 139.5],
    [86, 148],
    [94, 160.5],
    [131, 164.5],
    [139.5, 150],
  ],
  last: [
    [117, 107],
    [127, 119],
    [136.5, 136],
    [139.5, 150],
  ],
  folds: [
    [
      [121, 117],
      [127, 134],
      [129, 152],
    ],
    [
      [108, 139],
      [95, 132],
      [78, 134],
    ],
    [
      [112, 126],
      [114, 142],
      [110, 158],
    ],
  ],
};
/** 4. On all fours: it falls to the belly, just off the floor, with folds from
 *  the nape down across the side; the back hem lies down by the tail. */
const CRAWLS: CoatShape = {
  hoodless: true,
  first: [
    [86, 107],
    [75, 119],
    [72, 136],
    [77, 153.5],
  ],
  hem: [
    [77, 153.5],
    [86, 161.5],
    [100, 164.5],
    [114, 160],
    [126, 150],
  ],
  last: [
    [117, 107],
    [123, 119],
    [127, 134],
    [126, 150],
  ],
  folds: [
    [
      [119, 114],
      [101, 128],
      [76, 135],
    ],
    [
      [123, 128],
      [105, 142],
      [80, 149],
    ],
    [
      [121, 142],
      [108, 152],
      [92, 156],
    ],
  ],
};
/** 9. Running: the front falls back on the legs, the back stands open. */
const RUNS: CoatShape = {
  first: [
    [86, 107],
    [77, 121],
    [71.5, 138],
    [69, 157],
  ],
  hem: [
    [69, 157],
    [90, 166],
    [108, 167.5],
    [128, 162],
    [148, 150],
  ],
  last: [
    [117, 107],
    [127, 120],
    [135, 134],
    [148, 150],
  ],
  folds: [
    [
      [98, 116],
      [106, 133],
      [115, 150],
    ],
    [
      [111, 118],
      [123, 133],
      [134, 145],
    ],
    [
      [86, 128],
      [89, 142],
      [92, 154],
    ],
  ],
};
const mirrored = (line: readonly At[]) =>
  line.map(([x, y]): At => [200 - x, y]);
/** From the front, or from behind, both sides are one. */
const bothSides = (
  first: readonly At[],
  half: readonly At[],
  folds: CoatShape["folds"],
): CoatShape => ({
  first,
  last: mirrored(first),
  hem: [...half, ...mirrored(half.slice(0, -1)).reverse()],
  folds,
});
const FACES_US = bothSides(
  [
    [84, 107],
    [74.5, 121],
    [69, 140],
    [63.6, 160],
  ],
  [
    [63.6, 160],
    [81, 164.6],
    [100, 165.8],
  ],
  [
    [
      [84, 126],
      [82, 140],
      [79, 154],
    ],
    [
      [116, 122],
      [119, 138],
      [121, 154],
    ],
    [
      [92, 118],
      [92, 128],
      [91, 138],
    ],
  ],
);
const SITS_TO_US = bothSides(
  [
    [84, 107],
    [73, 120],
    [66, 137],
    [60, 153],
  ],
  [
    [60, 153],
    [80, 157],
    [100, 158.5],
  ],
  [
    [
      [73, 134],
      [92, 141],
      [115, 139],
    ],
    [
      [127, 142],
      [108, 150],
      [84, 148],
    ],
    [
      [90, 119],
      [89, 125],
      [87, 131],
    ],
  ],
);

const between = (
  a: readonly At[],
  b: readonly At[],
  k: number,
): readonly At[] =>
  a.map(([x, y], i): At => [mix(x, b[i][0], k), mix(y, b[i][1], k)]);
/** Laid over by a tenth of the way, its hood is behind its head. */
const HOOD_FALLS = 0.1;
const blended = (a: CoatShape, b: CoatShape, k: number): CoatShape => ({
  first: between(a.first, b.first, k),
  hem: between(a.hem, b.hem, k),
  last: between(a.last, b.last, k),
  folds: a.folds.map((it, i) => between(it, b.folds[i], k)),
  hoodless: k < HOOD_FALLS ? a.hoodless : b.hoodless,
});

const moved = (shape: CoatShape, at: (it: At) => At): CoatShape => ({
  ...shape,
  first: shape.first.map(at),
  hem: shape.hem.map(at),
  last: shape.last.map(at),
  folds: shape.folds.map((it) => it.map(at)),
});
/** What of the cloth comes late, as lives.ts has it: its hem from where the
 *  body is, in art units, ahead and down. */
export interface HemLate {
  ahead: number;
  down: number;
}
/** The nearer to the hem, the more. */
const NECK = 112,
  HEM = 160;
const swung = (shape: CoatShape, { ahead, down }: HemLate): CoatShape => {
  const at = ([x, y]: At): At => {
    const k = clamp((y - NECK) / (HEM - NECK)) ** 1.6;
    return [x - ahead * k, y + down * k];
  };
  return moved(shape, at);
};

/** The one who sits has a longer one lie in its folds: the floor is there. */
const onTheFloor = (long: number, sits: number) =>
  mix(long, Math.min(long, 1), sits);
/** The same coat, so much longer from the neck to the hem. */
const lengthened = (shape: CoatShape, long: number): CoatShape => {
  if (long === 1) return shape;
  const at = ([x, y]: At): At => [x, y <= NECK ? y : NECK + (y - NECK) * long];
  return moved(shape, at);
};
/** Laid over by so many degrees it is on all fours; so many heights a second
 *  is a run. */
const LAID_OVER = 78,
  LYING_FROM = 40,
  RUNNING = 0.9;
export function coatFor(
  it: Pick<Actor, "facing" | "sits" | "tilt" | "pace" | "legs" | "hem">,
  long = 1,
): CoatShape {
  const late = it.hem ?? { ahead: 0, down: 0 },
    sits = it.sits ?? 0;
  if (it.facing === "down" || it.facing === "up")
    return swung(
      lengthened(blended(FACES_US, SITS_TO_US, sits), onTheFloor(long, sits)),
      late,
    );
  const lies = clamp(
      (Math.abs(it.tilt ?? 0) - LYING_FROM) / (LAID_OVER - LYING_FROM),
    ),
    runs = it.legs ? clamp(Math.abs(it.pace?.right ?? 0) / RUNNING) : 0;
  return swung(
    lengthened(
      blended(
        blended(blended(HANGS, RUNS, runs), SITS, sits),
        CRAWLS,
        it.legs ? lies : 0,
      ),
      onTheFloor(long, sits),
    ),
    late,
  );
}
