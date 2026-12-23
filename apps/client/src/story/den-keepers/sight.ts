/**
 * What the Lobby's camera shows of the den, in the den's drawing units
 * (docs/den-keepers.md, "Between the fighters"): the view, the fighters'
 * bodies and everything pressed or read. Pure numbers; stage-boxes.ts
 * measures them once the stage stands still.
 */
import type { Box } from "./rooms/types";
import { overlap } from "./rooms/fits";
import { shapesIn } from "./shapes";

/** A fighter as it is drawn, not its tap box. */
export interface Figure {
  /** Its middle. */
  x: number;
  /** Each of its parts: ears, wings and tail too. */
  parts: readonly Box[];
}
export interface Sign {
  press: Box;
  /** The plus and the word as they are drawn. */
  words: readonly Box[];
}
export interface Sight {
  view: Box;
  fighters: readonly Figure[];
  /** Controls, cards and names. */
  controls: readonly Box[];
  /** Open seats: bare words with a wider box to press round them. */
  signs: readonly Sign[];
  /** How far from a control whoever flies stays, on its way too. */
  berth: number;
}

export const grown = ([x0, y0, x1, y1]: Box, by: number): Box => [
  x0 - by,
  y0 - by,
  x1 + by,
  y1 + by,
];
/** How much of `a` is under `b`, 0 to 1. */
export function covered(a: Box, b: Box) {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]),
    h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return w > 0 && h > 0 ? (w * h) / ((a[2] - a[0]) * (a[3] - a[1])) : 0;
}

/** A control takes at most this much of its picture, and none of its middle. */
const BEHIND_CONTROL = 0.08;
/**
 * A sign's plus and word take none of it. The box to press round them, which
 * nobody sees, takes less than half: a tap on its middle is its own.
 */
const BEHIND_SIGN = 0.45;
/** The screen's edge cuts at most this much of it: whole, but for a hair. */
const PAST_THE_EDGE = 0.02;

/** Worked out once a stage for each place: they are asked for often. */
export function onceAStage<T>(of: (sight: Sight, box: Box) => T) {
  const stages = new WeakMap<Sight, WeakMap<Box, { is: T }>>();
  return (sight: Sight, box: Box): T => {
    let stage = stages.get(sight);
    if (!stage) stages.set(sight, (stage = new WeakMap()));
    let known = stage.get(box);
    if (!known) stage.set(box, (known = { is: of(sight, box) }));
    return known.is;
  };
}

/** How far (0 to 1 and more) from a box's middle to its side `at` is. */
const out = (from: number, to: number, at: number, square: number) =>
  Math.abs((2 * at - from - to) / (to - from)) ** square;
/**
 * Whether (x, y) is in what is drawn in a box: nothing here has corners.
 * 2 is an ellipse, more is squarer; measured on the drawings themselves
 * (docs/den-keepers.md, "Between the fighters").
 */
export const inDrawing = (
  [x0, y0, x1, y1]: Box,
  x: number,
  y: number,
  square: number,
) => out(x0, x1, x, square) + out(y0, y1, y, square) < 1;
/** A small Keeper's body. */
export const BODY_SQUARE = 3;

/** Points looked at across a box, and as many down it. */
const LOOKS = 14;
const EACH = Array.from({ length: LOOKS }, (_, i) => (i + 0.5) / LOOKS);
/** Those of the points in `box` that its own drawing covers, as inDrawing. */
const ROUND = EACH.map((down) =>
  EACH.map((across) => inDrawing([0, 0, 1, 1], across, down, BODY_SQUARE)),
);
const ALL = ROUND.flat().filter(Boolean).length;
/** How much of the one in `box` is behind a fighter's drawing, 0 to 1. */
export const behindFighters = onceAStage((sight, box) => {
  const [x0, y0, x1, y1] = box,
    { each, at } = shapesIn(sight);
  if (!each.some((f) => overlap(box, f.box))) return 0;
  let hit = 0;
  for (let j = 0; j < LOOKS; j++)
    for (let i = 0; i < LOOKS; i++)
      if (ROUND[j][i] && at(x0 + EACH[i] * (x1 - x0), y0 + EACH[j] * (y1 - y0)))
        hit++;
  return hit / ALL;
});

/** Whether anything that is pressed or read is in `box`. */
const isPressed = ({ controls, signs }: Sight, box: Box) =>
  controls.some((c) => overlap(box, c)) ||
  signs.some((s) => overlap(box, s.press));
/** How much of `box` is under a sign's box to press, 0 to 1. */
export const underSigns = ({ signs }: Sight, box: Box) =>
  signs.reduce((sum, s) => sum + covered(box, s.press), 0);

/** Of someone's feet on a raised top, behind a fighter at most. */
const FEET_HIDDEN = 0.1;
/** Whether its feet, and the edge they are on, show (rooms/slots.ts). */
export const feetShow = (sight: Sight, feet?: Box) =>
  !feet || behindFighters(sight, feet) <= FEET_HIDDEN;

/** The middle half of a box: what a finger aims at. */
export const middleHalf = ([x0, y0, x1, y1]: Box): Box => {
  const w = (x1 - x0) / 4,
    h = (y1 - y0) / 4;
  return [x0 + w, y0 + h, x1 - w, y1 - h];
};

const middleOf = ([x0, y0, x1, y1]: Box) =>
  [(x0 + x1) / 2, (y0 + y1) / 2] as const;
export const holds = ([x0, y0, x1, y1]: Box, x: number, y: number) =>
  x > x0 && x < x1 && y > y0 && y < y1;

/**
 * Whether one may rest at `box`: whole on the screen and under no control.
 * How much a fighter hides is another matter (behindFighters).
 */
export const mayRest = onceAStage((sight, box) => {
  const out = 1 - covered(box, sight.view);
  if (out >= PAST_THE_EDGE) return false;
  const over = sight.controls.filter((c) => overlap(box, c)),
    controls = over.reduce((sum, c) => sum + covered(box, c), 0),
    middle = middleHalf(box);
  return (
    out / PAST_THE_EDGE + controls / BEHIND_CONTROL < 1 &&
    !over.some((c) => overlap(middle, c)) &&
    underSigns(sight, box) <= BEHIND_SIGN &&
    !sight.signs.some(
      ({ press, words }) =>
        holds(press, ...middleOf(box)) ||
        words.some((w) => covered(box, w) > 0),
    )
  );
});
/** How much of `box` the stage doesn't show: off the screen, or under a control. */
export const outOfSight = onceAStage(
  (sight, box) =>
    1 -
    covered(box, sight.view) +
    sight.controls.reduce((sum, c) => sum + covered(box, c), 0) +
    underSigns(sight, box),
);
/** Room to fly at `box`: on the screen, well away from every control. */
export const openAir = (sight: Sight, box: Box) => {
  const { view, berth } = sight,
    room = grown(box, berth);
  return (
    covered(grown(box, berth / 2), view) > 1 - 1e-6 && !isPressed(sight, room)
  );
};

/**
 * What floats in the room: cards, names and buttons. The menu's slab reaches
 * the screen's edge: it is the picture's frame, and one may be next to it.
 */
export const floating = ({ controls, view }: Sight) =>
  controls.filter(([x0]) => x0 > view[0] + 1);
/**
 * Whether one flat on a wall at `box` keeps as far from what floats there as
 * fliers do: right under a card it would seem to hang from it.
 */
export const hangsClear = (sight: Sight, box: Box) => {
  const room = grown(box, sight.berth);
  return !floating(sight).some((c) => overlap(room, c));
};

/** Room to be at `box` for a moment, in the middle of something. */
export const roomFor = (sight: Sight, box: Box) =>
  covered(box, sight.view) > 1 - 1e-6 && !isPressed(sight, box);

/** With no more than this behind a fighter it is well seen. */
export const WELL_SEEN = 0.2;
export const badlySeen = (sight: Sight, box: Box) =>
  !mayRest(sight, box) || behindFighters(sight, box) > WELL_SEEN;
