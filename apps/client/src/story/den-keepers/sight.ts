/**
 * What the Lobby's camera shows of the den, in the den's drawing units
 * (docs/den-keepers.md, "Between the fighters"): the view, the fighters'
 * bodies and everything pressed or read. Pure numbers; stage-boxes.ts
 * measures them once the stage stands still.
 */
import type { Box } from "./rooms/types";

export interface Sight {
  view: Box;
  /** Bodies, not their tap boxes: someone resting behind one isn't seen. */
  fighters: readonly Box[];
  /** Each one whole, with its ears and its tail: same order. */
  figures: readonly Box[];
  /** Controls, cards and names. */
  controls: readonly Box[];
  /** How far from a control whoever flies stays, on its way too. */
  berth: number;
}

const area = ([x0, y0, x1, y1]: Box) =>
  Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
const shared = (a: Box, b: Box): Box => [
  Math.max(a[0], b[0]),
  Math.max(a[1], b[1]),
  Math.min(a[2], b[2]),
  Math.min(a[3], b[3]),
];
export const grown = ([x0, y0, x1, y1]: Box, by: number): Box => [
  x0 - by,
  y0 - by,
  x1 + by,
  y1 + by,
];
/** How much of `a` is under `b`, 0 to 1. */
export const covered = (a: Box, b: Box) => area(shared(a, b)) / area(a);

/** A fighter hides at most this much of someone resting. */
const BEHIND_FIGHTER = 0.2;
/** A control takes at most this much of its picture, and none of its middle. */
const BEHIND_CONTROL = 0.08;
/** The screen's edge cuts at most this much of it: whole, but for a hair. */
const PAST_THE_EDGE = 0.02;

/** The middle half of a box: what a finger aims at. */
export const middleHalf = ([x0, y0, x1, y1]: Box): Box => {
  const w = (x1 - x0) / 4,
    h = (y1 - y0) / 4;
  return [x0 + w, y0 + h, x1 - w, y1 - h];
};

/**
 * How badly someone resting at `box` would be seen: 0 whole, 1 and more not
 * to be chosen while there is anything better.
 */
export function hidden(sight: Sight, box: Box): number {
  const out = 1 - covered(box, sight.view),
    fighters = sight.fighters.reduce((sum, f) => sum + covered(box, f), 0),
    controls = sight.controls.reduce((sum, c) => sum + covered(box, c), 0),
    pressed = sight.controls.some((c) => covered(middleHalf(box), c) > 0);
  return (
    out / PAST_THE_EDGE +
    controls / BEHIND_CONTROL +
    fighters / BEHIND_FIGHTER +
    (pressed ? 10 : 0)
  );
}
/** How much of it is behind an ear, an arm or a tail: better not. */
export const behindFigures = (sight: Sight, box: Box) =>
  sight.figures.reduce((sum, f) => sum + covered(box, f), 0);
/** Whether someone in the air at `box` is well away from every control. */
export const awayFromControls = ({ controls, berth }: Sight, box: Box) =>
  controls.every((c) => covered(grown(box, berth), c) === 0);

/** Whether one may rest there on this stage. */
export const inSight = (sight: Sight, box: Box) => hidden(sight, box) < 1;
/** In sight, and clear of every fighter to its ears and tail: the best. */
export const inTheOpen = (sight: Sight, box: Box) =>
  inSight(sight, box) && behindFigures(sight, box) === 0;
/**
 * The most that may be hidden where a stage has no clear place left: about a
 * third behind a fighter, on a 4:3 screen with a party of two.
 */
export const AT_A_PINCH = 1.6;
