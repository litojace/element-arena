/** The wall, the dark, the eight and the eye: shots 56 to 64. */
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { drawEye } from "../../../props/ink-eye";
import type { Actor } from "../cast/actors";
import { CINDRAKE_LINES } from "../cast/cindrake-poses";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { turnedRound } from "../cast/turned-round";
import { VOLTKIT_LINES } from "../cast/voltkit-poses";
import type { Clip, Ready } from "../clips/clip";
import { alongBench, fromFront } from "../clips/lenses";
import { LAMPS, floor } from "../kitchen-map";
import { ALL_LIT, dimmed } from "../kitchen/evening";
import { lands, type Lens } from "../kitchen/lens";
import { DOOR_GLASS } from "../kitchen/oven";
import type { Covers } from "../kitchen/room";
import {
  AT_THE_END,
  boxAtTheEnd,
  COMES_BACK,
  ONE_LAMP,
  PITCH_DARK,
  seenAt,
  SHUT,
} from "./after-slam";
import { flourLies } from "./over-flour";
import { posed } from "./posed";

/** The trails over the flour; and, once it has been dark, the smear. */
const inked =
  (smeared = false) =>
  ({ flour, ink }: Ready): Covers =>
    flourLies(flour, {
      ...ink.trails,
      bench: [...ink.trails.bench!, ...(smeared ? [ink.smear] : [])],
    });

/** Their backs to us, at the wall. */
const turnedAway: Actor[] = [
  { ...{ id: "pyranda", at: floor(3.02, 2.55) }, ...poseIn(PYRANDA_LINES, 56) },
  {
    ...{ id: "mossloth", at: floor(4.45, 2.35) },
    ...poseIn(MOSSLOTH_LINES, 56),
  },
  { ...{ id: "voltkit", at: floor(5.05, 2.5) }, ...poseIn(VOLTKIT_LINES, 56) },
];
/** (Wide enough for all eight to be counted.) */
const theWall = {
  ...{ ...SHUT, covers: inked(), things: boxAtTheEnd(9) },
  lens: fromFront(floor(4.2, 2.4), {
    ...{ focal: 2150, up: 2.2, on: { x: 750, y: 1330 } },
  }),
  who: turnedAway,
};

/** So small a bead is all that is left of each flame. */
export const BEAD = 0.13,
  TINY = 0.42;
const burning =
  (flame: number, glows: number) =>
  (it: Actor): Actor => ({
    ...{ ...it, glows, flame: it.id === "cindrake" ? flame : undefined },
    tail: it.tail && { ...it.tail, fire: Math.sqrt(flame) },
  });
const inTheDark = (it: Actor) => ({
  ...burning(BEAD, 0)(it),
  eyesShine: 1,
});
const standing = (
  it: Pick<Actor, "id" | "mood" | "tail">,
  more: Partial<Actor> = {},
): Actor => ({
  ...{ facing: "down", mouth: "shut", ...it },
  at: AT_THE_END[it.id as keyof typeof AT_THE_END],
  ...more,
});
const theFour: Actor[] = [
  standing(
    { id: "pyranda", mood: "worried", tail: tailOf("pyranda", "rests") },
    { bag: true },
  ),
  standing({ id: "mossloth", mood: "normal" }),
  standing({
    ...{ id: "voltkit", mood: "surprised" },
    tail: tailOf("voltkit", "rests"),
  }),
  standing({ id: "cindrake", mood: "worried", tail: TAILS.rests }),
];
const dark = {
  ...{ ...PITCH_DARK, covers: inked(), things: boxAtTheEnd(9) },
  lens: seenAt(1.07, 2900, { feet: 1280 }),
};

/** In the oven's glass, `open` so far: it looks down at the box. */
export const showsTheEye = (
  c: CanvasRenderingContext2D,
  lens: Lens,
  open: number,
) => {
  const { x, y, size } = lands(lens, DOOR_GLASS);
  drawEye(
    c,
    { x, y, eye: DOOR_GLASS.wide * 0.4 * size },
    {
      ...{ open, x: 0, y: 0.35 },
    },
  );
};
const theEye: Clip["over"] = (c, _, __, { lens }) => showsTheEye(c, lens, 0.85);
/** All four look back at the oven: the box between them, nothing before it. */
const theEnd = {
  ...{ ...COMES_BACK, covers: inked(true), things: boxAtTheEnd(8) },
  lens: seenAt(1.05, 2600, { feet: 1285 }),
  who: [
    {
      ...{ id: "pyranda", at: floor(4.35, 2.7) },
      ...poseIn(PYRANDA_LINES, 56),
    },
    {
      ...{ id: "mossloth", at: floor(3.95, 1.86) },
      ...poseIn(MOSSLOTH_LINES, 56),
    },
    {
      ...{ id: "voltkit", at: floor(4.4, 0.25) },
      ...poseIn(VOLTKIT_LINES, 56),
    },
    {
      ...{ id: "cindrake", facing: "up", mood: "normal" },
      ...{ at: floor(4.5, -0.45), tail: TAILS.low },
    },
  ].map((it) => burning(TINY, 1.4)(it as Actor)),
  over: theEye,
};

const TO_THE_BOX: Partial<Record<Actor["id"], Actor["gaze"]>> = {
  ...{ pyranda: "down-right", voltkit: "down-left", cindrake: "down-left" },
};

/** On the oven's glass and the box, from the same place as before: only the
 *  lens is longer. */
export const AT_THE_EYE = alongBench(DOOR_GLASS, {
  focal: 7300,
  on: { x: 505, y: 560 },
});

export const INK_SHOTS = [
  posed(56, theWall),
  posed(57, {
    ...theWall,
    evening: {
      ...{ ...dimmed(ALL_LIT, 0.45), fire: 0, workLamp: 0 },
      // (The last one, right over them.)
      lamps: LAMPS.map((x) => (x === 4.5 ? 1 : 0)),
    },
  }),
  posed(58, {
    ...dark,
    who: theFour
      .map((it) =>
        it.id === "mossloth"
          ? { ...it, ...poseIn(MOSSLOTH_LINES, 58), mood: "normal" as const }
          : it,
      )
      .map(inTheDark),
  }),
  posed(59, {
    ...dark,
    // (Toward the chalk; Mossloth, at whose side it is, looks where it did.)
    who: theFour
      .map(inTheDark)
      .map((it) => ({ ...it, gaze: TO_THE_BOX[it.id] })),
  }),
  posed(60, {
    ...{ ...ONE_LAMP, covers: inked(true), things: boxAtTheEnd(8) },
    // (On the two beside it: Pyranda and Cindrake are past either edge.)
    lens: seenAt(1.0, 4700, { feet: 1325 }),
    who: theFour
      .filter(({ id }) => id === "mossloth" || id === "voltkit")
      .map(burning(TINY, 1.4)),
  }),
  posed(61, {
    ...{ ...ONE_LAMP, covers: inked(true), things: boxAtTheEnd(8) },
    lens: seenAt(1.85, 5000, { feet: 1370 }),
    who: [
      {
        ...{ id: "pyranda", at: AT_THE_END.pyranda },
        ...turnedRound(poseIn(PYRANDA_LINES, 61)),
        arms: both(SIDE.farHangs, SIDE.hangs),
      },
      theFour[1],
    ].map((it) => burning(TINY, 1.4)(it as Actor)),
  }),
  posed(62, {
    ...{ ...ONE_LAMP, covers: inked(true) },
    lens: seenAt(-0.3, 8000, { feet: 1500, x: 420, up: 3 }),
    who: [
      {
        ...{ id: "cindrake", at: AT_THE_END.cindrake },
        ...poseIn(CINDRAKE_LINES, 62),
      },
    ],
  }),
  posed(63, theEnd),
  // (We have come up to it: the eye is to be read on a phone, the 8 with it.)
  posed(64, { ...theEnd, lens: AT_THE_EYE }),
];
