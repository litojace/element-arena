import { CHAMPION_OUTLINE } from "../../art-outline";
import { flat, smooth, swelling, type Pt } from "../../champion-redesign/kit";
import type { Kit } from "./types";
import { sampled } from "./folds";

/**
 * How a sleeve meets its garment: one piece of clothing, never a sleeve laid
 * over it. The arms of the bodies leave them the same way
 * (champion-redesign/plush/arm-shape.ts); the garment's side of it is the
 * bodice's (bodice.ts).
 */
export type Sewn =
  /** Out from under the bodice, which covers its root: at the body's side. */
  | "under"
  /**
   * Over it, the near arm in profile: the cloth comes out of the bodice's own,
   * and both ink lines start on it, below the head, from nothing.
   */
  | "across";

/** A sleeve's two sides, each from the shoulder down to the hem. */
export interface Sides {
  upper: readonly Pt[];
  lower: readonly Pt[];
}
export interface Armhole {
  /** The sides as the cloth is cut, and as its ink line is drawn. */
  cut: Sides;
  inked: Sides;
  /** Where each ink line runs out into the cloth. */
  ends: string;
}

const STEPS = 41;
/** How much of the elbow's dent the inner side keeps: all of it is a nick. */
const DENT = 0.2;
/** A side in one soft curve. */
function eased(side: readonly Pt[]): Pt[] {
  const [from, bend, to] = [0, (side.length - 1) >> 1, side.length - 1].map(
    (i) => side[i],
  );
  const between = (axis: 0 | 1) => {
    const chord = (from[axis] + to[axis]) / 2;
    return chord + (bend[axis] - chord) * DENT;
  };
  return [from, [between(0), between(1)], to];
}

/** How long a line takes to swell from nothing (art units). */
const SWELLS = 9;
/** The first `SWELLS` of a run of points, for a line's soft end. */
export function softEnd(run: readonly Pt[]): Pt[] {
  const end = [run[0]];
  for (let i = 1, long = 0; i < run.length && long < SWELLS; i++) {
    long += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]);
    end.push(run[i]);
  }
  return end;
}
export const fadedOut = (run: readonly Pt[], ink: string) =>
  flat(swelling(softEnd(run), CHAMPION_OUTLINE), ink);

/** How far down the sleeve each line has its full weight (0 to 1). */
const OPENS = { upper: 0.48, lower: 0.54 };

export function armhole(
  { upper, lower }: Sides,
  sewn: Sewn,
  ink: string,
): Armhole {
  const cut = { upper, lower: eased(lower) };
  if (sewn === "under") return { cut, inked: cut, ends: "" };
  const open = (side: readonly Pt[], from: number) => {
    const fine = sampled(side, STEPS),
      start = Math.round(from * (STEPS - 1));
    return {
      inked: fine.slice(start),
      end: fadedOut(fine.slice(0, start + 2).reverse(), ink),
    };
  };
  const over = open(cut.upper, OPENS.upper),
    under = open(cut.lower, OPENS.lower);
  return {
    cut,
    inked: { upper: over.inked, lower: under.inked },
    ends: over.end + under.end,
  };
}

/** Where a sleeve that lies across begins to show, and is all there (0 to 1). */
const COMES_OUT = [0.12, 0.44] as const;
/** Its cloth, coming softly out of the bodice's between two heights of the arm. */
export function outOfBodice(
  k: Kit,
  name: string,
  art: string,
  along: (t: number) => Pt,
) {
  const [[x1, y1], [x2, y2]] = COMES_OUT.map(along),
    n = (v: number) => +v.toFixed(1),
    id = `${name}root`;
  const shown = k.linear(
    `${id}s`,
    [n(x1), n(y1), n(x2), n(y2)],
    [
      [0, "#ffffff", 0],
      [1, "#ffffff", 1],
    ],
  );
  const mask = k.url(id);
  return `<mask id="${mask.slice(5, -1)}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="400">${flat("M-100 -100H300V300H-100Z", shown)}</mask><g mask="${mask}">${art}</g>`;
}
/** Runs a path on along more points, from where it stands. */
export const along = (points: readonly Pt[]) =>
  smooth(points, false).replace(/^M\S+ [^C]+/, "");
