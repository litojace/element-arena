import { CHAMPION_OUTLINE } from "../../art-outline";
import {
  flat,
  line,
  smooth,
  taper,
  type Pt,
} from "../../champion-redesign/kit";
import type { Fabric } from "./fabric";
import { sampled } from "./folds";

/**
 * How a sleeve is sewn to its bodice: one garment, never a sleeve laid over
 * it. The outer line runs softly from under the chin over the shoulder into
 * the sleeve; the inner one starts at the armpit and thins to nothing; no ink
 * crosses the shoulder or the chest, only the seam, a thin line in the
 * cloth's own shade. The arms of the bodies leave them the same way
 * (champion-redesign/plush/arm-shape.ts).
 */
export type Sewn =
  /** At the body's side, from the front and from behind. */
  | "beside"
  /** Across the body, in profile: open at the shoulder. */
  | "across"
  /** Raised, from any side: open as far as the arm lies on the body. */
  | "raised"
  /** The far arm in profile: the body hides its root. */
  | "behind";

/** A sleeve's two sides, each from the shoulder down to the hem. */
export interface Sides {
  upper: readonly Pt[];
  lower: readonly Pt[];
}
export interface Armhole {
  /** The sides as the cloth is cut, and as its ink line is drawn. */
  cut: Sides;
  inked: Sides;
  /** From the lower side's top round the shoulder: closes the cloth. */
  close: string;
  /** Drawn inside the cloth. */
  seam: string;
  /** Drawn over it: where each ink line runs out into the cloth. */
  creases: string;
}

const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** Where the neck runs into the shoulder, under the chin, right of the middle. */
const NECK = { out: 11.4, y: 111.6 };
/** The bodice's side, by height: past it a sleeve hangs free. */
const SIDE: readonly Pt[] = [
  [114, 17],
  [120, 24],
  [128, 26.4],
  [141, 29.4],
  [170, 30],
];
const sideAt = (y: number) => {
  const i = Math.max(
    1,
    SIDE.findIndex(([below]) => below >= y),
  );
  const [[y0, x0], [y1, x1]] = [SIDE[i - 1], SIDE[i]];
  return x0 + ((x1 - x0) * (Math.max(y0, y) - y0)) / (y1 - y0);
};
/** The armpit: this far in from the side, or this far below the shoulder. */
const ARMPIT = { inside: 3, below: 13 };
const STEPS = 41;

/** How much of the elbow's dent the inner line keeps: all of it is a nick. */
const DENT = 0.4;
/** A side from one of its places on to the hem, in one soft curve. */
function eased(fine: readonly Pt[], from: number): Pt[] {
  const [start, bend, end] = [from, (from + STEPS - 1) >> 1, STEPS - 1].map(
    (i) => fine[i],
  );
  const between = (axis: 0 | 1) => {
    const chord = (start[axis] + end[axis]) / 2;
    return chord + (bend[axis] - chord) * DENT;
  };
  return [start, [between(0), between(1)], end];
}
/** An ink line's end: straight on from its start, thinning into the cloth. */
function runOut([start, next]: readonly Pt[], long: number, ink: string) {
  const far = Math.hypot(start[0] - next[0], start[1] - next[1]) || 1;
  const [dx, dy] = [(start[0] - next[0]) / far, (start[1] - next[1]) / far];
  // It lifts a little toward the shoulder as it goes.
  const run = [0, 0.33, 0.66, 1].map((t): Pt => [
    start[0] + dx * long * t,
    start[1] + dy * long * t - long * 0.18 * t ** 2,
  ]);
  return flat(taper(run, CHAMPION_OUTLINE), ink);
}

function beside(
  { upper, lower }: Sides,
  { deep }: Fabric,
  ink: string,
): Armhole {
  const way = upper[0][0] < 100 ? -1 : 1,
    fine = sampled(lower, STEPS),
    shoulder = (upper[0][1] + lower[0][1]) / 2;
  const found = fine.findIndex(
    ([x, y]) =>
      way * (x - 100) > sideAt(y) - ARMPIT.inside ||
      y > shoulder + ARMPIT.below,
  );
  const start = found < 0 ? STEPS - 8 : Math.max(1, found),
    pit = fine[start],
    neck: Pt = [100 + way * NECK.out, NECK.y];
  const under = eased(fine, start);
  // From the neck over the round of the shoulder.
  const over = [neck, ...upper.slice(2)];
  const sides = { upper: over, lower: under };
  const bend: Pt = [
    (pit[0] + neck[0]) / 2 - way * 2.4,
    (pit[1] + neck[1]) / 2 + 2.4,
  ];
  const sewnAlong = `Q${p(bend)} ${p(neck)}`;
  return {
    cut: sides,
    inked: sides,
    close: `${sewnAlong}Z`,
    seam: line(`M${p(pit)}${sewnAlong}`, deep, 2, 0.5),
    creases: runOut(under, 5, ink),
  };
}

/** Both lines start on the body, this far along the sleeve (0 to 1). */
const OPENS: Record<
  "across" | "raised",
  readonly [upper: number, lower: number]
> = {
  across: [0.34, 0.5],
  raised: [0.42, 0.42],
};
function open(
  { upper, lower }: Sides,
  sewn: "across" | "raised",
  ink: string,
): Armhole {
  const fine = [upper, lower].map((side) => sampled(side, STEPS)),
    from = OPENS[sewn].map((t) => Math.round(t * (STEPS - 1)));
  const [u, l] = [upper[0], lower[0]];
  // Round over the top of the shoulder.
  const top: Pt = [
    (u[0] + l[0]) / 2 + (u[0] - upper[1][0] + l[0] - lower[1][0]) * 1.6,
    (u[1] + l[1]) / 2 + (u[1] - upper[1][1] + l[1] - lower[1][1]) * 1.6,
  ];
  const inked = {
    upper: fine[0].slice(from[0]),
    lower: eased(fine[1], from[1]),
  };
  return {
    cut: {
      upper,
      lower: [...fine[1].slice(0, from[1]), ...inked.lower],
    },
    inked,
    close: `Q${p(top)} ${p(u)}Z`,
    seam: "",
    creases: runOut(inked.upper, 8, ink) + runOut(inked.lower, 6, ink),
  };
}

export function armhole(
  sides: Sides,
  sewn: Sewn,
  fabric: Fabric,
  ink: string,
): Armhole {
  if (sewn === "beside") return beside(sides, fabric, ink);
  if (sewn === "across" || sewn === "raised") return open(sides, sewn, ink);
  return {
    cut: sides,
    inked: sides,
    close: "Z",
    seam: "",
    creases: "",
  };
}
/** Runs a path on along more points, from where it stands. */
export const along = (points: readonly Pt[]) =>
  smooth(points, false).replace(/^M\S+ [^C]+/, "");
