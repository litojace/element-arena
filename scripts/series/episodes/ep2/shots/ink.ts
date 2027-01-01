/** The wall, the dark, the eight and the eye: shots 56 to 64. */
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { drawEye } from "../../../props/ink-eye";
import type { Actor } from "../cast/actors";
import { CINDRAKE_LINES, SHRUNK, SPOON_HANGS } from "../cast/cindrake-poses";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES, STILL_DUSTED } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { turnedRound } from "../cast/turned-round";
import { withBag } from "../cast/with-bag";
import { PATTED, VOLTKIT_LINES } from "../cast/voltkit-poses";
import type { Clip, Ready } from "../clips/clip";
import { alongBench, fromFront } from "../clips/lenses";
import { BENCH, BOX_LAST, LAMPS, floor, onBench } from "../kitchen-map";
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
import { afterTheBlast } from "./over-flour";
import { posed } from "./posed";

/** The trails over the flour; and, once it has been dark, the smear. */
const inked =
  (smeared = false) =>
  (ready: Ready): Covers =>
    afterTheBlast(ready, {
      ...ready.ink.trails,
      bench: [
        ...ready.ink.trails.bench!,
        ...(smeared ? [ready.ink.smear] : []),
      ],
    });

/** So far the one that comes to the box has come, 0 to 1. */
export const stillRunning = (ready: Ready, far: number): Covers =>
  afterTheBlast(ready, ready.ink.running(far));

/** Only along the cupboards' foot, its tip so far out from it, 0 to 1. */
export const curling = (ready: Ready, curls = 0): Covers =>
  afterTheBlast(ready, ready.ink.atTheFoot(curls));

/** Where the two on the far side stand as 56 begins, when it ends, and after
 *  a small step to the others in 57: nobody ever behind anybody for long. */
export const AT_THE_WALL = {
  voltkit: { first: floor(4.64, 0.38), then: floor(5.56, 0.38), near: 5.36 },
  cindrake: { first: floor(5.39, -0.53), then: floor(6.5, -0.53), near: 6.24 },
} as const;
/** Their tails there. (Voltkit's flat on the ground, the light at its end behind
 *  Pyranda's head: higher, that would sit on top of it.) */
export const TAIL_AT_THE_WALL = {
  voltkit: { bends: [-22, -10, -6, -4, -2] },
  cindrake: TAILS.low,
} as const;
/** Their backs to us, at the wall: Mossloth right at the box, on its door side,
 *  Pyranda to the right of it, and the other two past them. */
const turnedAway = (when: "first" | "then"): Actor[] => [
  { ...{ id: "pyranda", at: floor(4.86, 2.55) }, ...poseIn(PYRANDA_LINES, 56) },
  {
    ...{ id: "mossloth", at: floor(4.15, 1.43) },
    ...{ ...poseIn(MOSSLOTH_LINES, 56), floured: STILL_DUSTED },
  },
  {
    ...{ id: "voltkit", at: AT_THE_WALL.voltkit[when] },
    ...{
      ...poseIn(VOLTKIT_LINES, 56),
      tail: TAIL_AT_THE_WALL.voltkit,
    },
  },
  {
    ...{ id: "cindrake", facing: "up", mood: "normal" },
    ...{
      at: AT_THE_WALL.cindrake[when],
      tail: TAIL_AT_THE_WALL.cindrake,
      flame: SHRUNK,
    },
    // (From behind, its right paw is on our right.)
    arms: both(FRONT.hangs, SPOON_HANGS.arms[0].bones),
    spoon: { arm: "armR", turn: -SPOON_HANGS.spoon.turn, roll: 180 },
  },
];
/** (Wide enough for all eight to be counted.) */
const theWall = {
  ...{ ...SHUT, covers: inked(), things: boxAtTheEnd(9) },
  lens: fromFront(floor(4.2, 2.4), {
    ...{ focal: 1950, up: 3, on: { x: 580, y: 1330 } },
  }),
};

/** The one lamp's pool lies on the box's front: the 8 is the brightest thing in
 *  the picture. */
const poolOnTheBox = {
  ...{ at: { ...BOX_LAST, up: BENCH.tall }, shadow: [0, 0] as const },
  surfaces: () => [],
  lights: [
    {
      at: { x: BOX_LAST.x + 0.5, y: BOX_LAST.y - 0.3, up: BENCH.tall + 0.5 },
      ...{ color: [1, 0.9, 0.7] as const, reach: 1, power: 3 },
    },
  ],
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
  it: Pick<Actor, "id" | "mood" | "tail" | "floured">,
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
  standing({ id: "mossloth", mood: "normal", floured: STILL_DUSTED }),
  standing({
    ...{ id: "voltkit", mood: "surprised", floured: PATTED },
    tail: tailOf("voltkit", "rests"),
  }),
  standing({ id: "cindrake", mood: "worried", tail: TAILS.rests }),
];
/** Close together in the dark, before the box: four pairs of eyes, as big as a
 *  phone needs them. */
export const HUDDLED = {
  ...{ pyranda: floor(4.35, 2.33), mossloth: AT_THE_END.mossloth },
  ...{ voltkit: floor(4.4, 1.08), cindrake: floor(4.45, 0.45) },
} as const satisfies Partial<Record<Actor["id"], Actor["at"]>>;
const huddled = (it: Actor): Actor => ({
  ...it,
  at: HUDDLED[it.id as keyof typeof HUDDLED],
});
/** The four in 58 and 59: one stand, so that no eyes jump between them. */
const inTheHuddle = theFour
  .map((it) =>
    it.id === "mossloth"
      ? { ...it, ...poseIn(MOSSLOTH_LINES, 58), mood: "normal" as const }
      : it,
  )
  .map(huddled)
  .map(inTheDark);
/** 58 is seen from here, and 59 goes nearer from here. */
export const IN_THE_DARK_FROM = seenAt(1.4, 3750, { feet: 1350, x: 510 });
const dark = {
  ...{ ...PITCH_DARK, covers: inked(), things: boxAtTheEnd(9) },
  lens: IN_THE_DARK_FROM,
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
/** Cindrake from 62 on: so far off that the flame on its tail is clear of
 *  Voltkit's wing. */
const LAST_PLACE = floor(4.5, -0.65);
/** All four look back at the oven: the box between them, nothing before it. */
const theEnd = {
  ...{ ...COMES_BACK, covers: inked(true), things: boxAtTheEnd(8) },
  lens: seenAt(1.05, 2600, { feet: 1285 }),
  who: [
    {
      ...{ id: "pyranda", at: floor(4.35, 2.7) },
      // (Its bag is before its belly: from behind nothing of it is seen.)
      ...{ ...poseIn(PYRANDA_LINES, 56), arms: both(FRONT.hangs) },
    },
    {
      ...{ id: "mossloth", at: floor(3.95, 1.86) },
      ...{ ...poseIn(MOSSLOTH_LINES, 56), floured: STILL_DUSTED },
    },
    {
      // (Its tail up, wary: from 64's place nothing of it is seen.)
      ...{ id: "voltkit", at: floor(4.4, 0.14) },
      ...{
        ...poseIn(VOLTKIT_LINES, 56),
        tail: { bends: [-8, 14, 44, 72, 96] },
      },
    },
    {
      ...{ id: "cindrake", facing: "up", mood: "normal" },
      ...{ at: LAST_PLACE, tail: { bends: [-22, -6, 14, 44, 70] } },
      // (Its right paw: from behind, the one on the right.)
      arms: both(FRONT.hangs, SPOON_HANGS.arms[0].bones),
      spoon: { arm: "armR", turn: 150, roll: 180 },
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
  posed(56, { ...theWall, who: turnedAway("first") }),
  posed(57, {
    ...{ ...theWall, who: turnedAway("then") },
    evening: {
      ...{ ...dimmed(ALL_LIT, 0.45), fire: 0, workLamp: 0 },
      // (The last one, right over them.)
      lamps: LAMPS.map((x) => (x === 4.5 ? 1 : 0)),
    },
  }),
  posed(58, {
    ...dark,
    who: inTheHuddle,
  }),
  posed(59, {
    ...dark,
    // (Nearer still: from one edge of the picture to the other.)
    lens: seenAt(1.4, 4350, { feet: 1290, x: 500 }),
    // (Toward the chalk; Mossloth, at whose side it is, looks where it did.)
    who: inTheHuddle.map((it) => ({ ...it, gaze: TO_THE_BOX[it.id] })),
  }),
  posed(60, {
    ...{ ...ONE_LAMP, covers: inked(true) },
    things: (ready) => [...boxAtTheEnd(8)(ready), poolOnTheBox],
    // (On the box and who stands at its side: the rest are past the edges.)
    lens: alongBench(onBench(3.7), { focal: 8600, on: { x: 700, y: 1235 } }),
    who: theFour.filter(({ id }) => id === "mossloth").map(burning(TINY, 1.4)),
  }),
  posed(61, {
    ...{ ...ONE_LAMP, covers: inked(true), things: boxAtTheEnd(8) },
    // (So far right that Pyranda's tail flame stays whole as we come nearer.)
    lens: seenAt(1.85, 5000, { feet: 1370, x: 575 }),
    who: [
      {
        ...{ id: "pyranda", at: AT_THE_END.pyranda },
        ...withBag(turnedRound(poseIn(PYRANDA_LINES, 61))),
      },
      theFour[1],
    ].map((it) => burning(TINY, 1.4)(it as Actor)),
  }),
  posed(62, {
    // (All of it at one side: behind the wings it would be a second pair.)
    ...ONE_LAMP,
    covers: (ready) => curling(ready),
    lens: seenAt(-0.3, 8000, { feet: 1500, x: 420, up: 3 }),
    who: [
      {
        ...{ id: "cindrake", at: AT_THE_END.cindrake },
        ...poseIn(CINDRAKE_LINES, 62),
        ...SPOON_HANGS,
      },
    ],
  }),
  posed(63, theEnd),
  // (We have come up to it: the eye is to be read on a phone, the 8 with it.)
  posed(64, { ...theEnd, lens: AT_THE_EYE }),
];
