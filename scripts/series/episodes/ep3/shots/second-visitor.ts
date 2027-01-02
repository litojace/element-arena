/** Shots 55 to 62: goodbye at the elevator, and somebody new under the water
 *  tank, with an open palm. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Lens } from "../../ep2/kitchen/lens";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { bagOnArm } from "../props/bag-on-arm";
import { badgeOnTip } from "../props/badge-on-tip";
import { badgeStuck } from "../props/badge-stuck";
import { coilTail, type CoilTail } from "../props/coil-tail";
import { hatOn } from "../props/hat-on";
import { inkOnFloor, type Spill } from "../props/ink-on-floor";
import type { RoofThings } from "../props/roof-things";
import { HUGGERS, roundThePipe } from "../props/round-the-pipe";
import { scaled } from "../props/scaled";
import { underTheTank } from "../props/under-the-tank";
import { VENT_PIPE } from "../roof-map";
import { DAWN } from "../roof/night";
import type { Thing } from "../roof/placed-art";
import { along, lowBy } from "../roof/views";
import { CAB_SUNK } from "./cab-sinks";
import type { RoofShot } from "./shot";

const MORNING = { night: DAWN } as const;
/** The cab's floor is so far over its foot. */
const CAB_FLOOR = 0.1;
/** Where each stands across the cab: ears and leaves clear of its frame. */
const ACROSS = { mossloth: -0.67, voltkit: -0.3, pyranda: 0.04 } as const;
/** The three in the glass cab: Voltkit in the middle, the 7 to us. (Pyranda's
 *  tail goes to the right: from the left its flame stays in the cab.) The two
 *  beside it wave with the paw that the box doesn't hide. */
export const riders = ({ hat, bag }: RoofThings, sunk: number): Actor[] => {
  const up = CAB_FLOOR - sunk;
  return [
    {
      ...{ id: "mossloth", facing: "down", leaves: true, rides: true },
      ...{
        at: { x: -8.95, y: ACROSS.mossloth, up },
        mood: "happy",
        mouth: "shut",
      },
      arms: [arm("armL", FRONT.hangs), arm("armR", FRONT.up)],
    },
    {
      ...{ id: "pyranda", facing: "down", rides: true, tail: TAILS.pleased },
      ...{
        at: { x: -8.85, y: ACROSS.pyranda, up },
        mood: "happy",
        mouth: "open",
      },
      // (Small and quick, its elbow in: the glass is close.)
      arms: [arm("armL", FRONT.shrugs), arm("armR", FRONT.nut)],
      // (Picked up again by the stairs, next to the elevator.)
      before: [bagOnArm(bag, "armR")],
    },
    {
      ...{ id: "voltkit", facing: "down", rides: true, tail: TAILS.pleased },
      ...{
        at: { x: -8.6, y: ACROSS.voltkit, up },
        mood: "gentle",
        mouth: "shut",
      },
      // (Both, over the box.)
      arms: both(FRONT.up),
      // (It put it back on in shot 53.)
      before: [hatOn(hat)],
    },
  ];
};

/** One of the box's own units, in the roof's, and how high its middle is. */
const BOX_UNIT = 0.00594,
  BOX_MIDDLE = 0.21;
/** On the cab's floor before Voltkit, whole behind the glass, square to the
 *  roof and drawn as that lens's eye sees it. */
export const boxInCab = (sunk: number, { eye }: Lens) => {
  const at = { x: -8.2, y: ACROSS.voltkit, up: CAB_FLOOR - sunk },
    away = eye.x - at.x,
    degrees = (up: number) => (Math.atan2(up, away) * 180) / Math.PI;
  return {
    ...{ ...at, rides: true },
    seen: {
      view: {
        turn: degrees(at.y - eye.y),
        above: degrees(eye.up - at.up - BOX_MIDDLE),
        far: away / BOX_UNIT,
      },
    },
  };
};
/** At rest behind it, the badge on its tip. */
export const WITH_BADGE: CoilTail = {
  spine: [
    [0, 0, 8],
    [24, 5, 9.2],
    [46, 0, 9.8],
    [62, -16, 10],
    [68, -38, 10],
    [70, -60, 9.6],
  ],
  turns: 7,
};
/** Seen from behind, on our side of its body. */
export const FROM_BEHIND: CoilTail = {
  spine: [
    [0, 0, 8],
    [16, 14, 9.2],
    [38, 14, 9.8],
    [50, -4, 10],
    [66, -14, 9.6],
  ],
  turns: 5,
};
/** As it smiles in shot 59: straight up behind it, the badge on its tip. */
export const UP_WITH_JOY: CoilTail = {
  spine: [
    [0, 0, 8],
    [36, 4, 9.2],
    [62, -10, 9.8],
    [74, -42, 10],
    [76, -82, 10],
    [75, -122, 10],
    [76, -158, 10],
    [78, -184, 9.6],
  ],
  turns: 15,
};
/** Toward the keys and up before it, all of its pull in its tip. */
export const PULLS_KEYS: CoilTail = {
  spine: [
    [0, 0, 8],
    [-26, 8, 9.2],
    [-52, 6, 9.8],
    [-72, -10, 10],
    [-82, -40, 10],
    [-82, -74, 10],
    [-78, -108, 10],
    [-82, -138, 9.6],
  ],
  turns: 13,
};
const coilemur = (tail: CoilTail, look: Partial<Actor>): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  at: { x: 3.4, y: -0.4, up: 0 },
  behind: [coilTail(tail)],
  ...look,
});
/** At the floor behind the tank, between it and the washing: the tank to our
 *  left, Coilemur further off to the right, its ears under what is said. */
const FROM_THE_FLOOR = along(0.9, 2.16, {
  ...{ y: -2.01, horizon: 725 },
  eye: { x: 3.1, y: -2.1, up: 0.26 },
});
/** Its own camera, a step nearer and to the right: the palm at our lower left. */
const NEARER = along(0.9, 1.75, {
    ...{ y: -2.36, horizon: 700 },
    eye: { x: 2.9, y: -2.3, up: 0.3 },
  }),
  /** So the tank's dark and the arm go by. */
  ARM_NEARER = { size: 1.3, x: -960, y: -150 } as const;
const FAR_OFF = { x: 0.9, y: -2.52, up: 0 } as const;
/** (The pool runs out of the picture's left: its far end is never seen.) */
export const SPILLS: readonly Spill[] = [
  { x: 1.8, y: -1.36, rx: 0.78, ry: 0.68 },
  { x: 2.2, y: -1.86, rx: 0.3, ry: 0.2, turned: 2 },
  { x: 1.75, y: -2.1, rx: 0.26, ry: 0.16, turned: 4 },
];
/** Where Coilemur is in shots 60 and 62. */
const BY_THE_PIPE = { x: 5, y: -1.08, up: 0 } as const;
/** Pixels count on a phone: larger than they would be. */
export const KEYS_SIZE = 3;
export const byThePipe = (ready: RoofThings, look: Partial<Actor>) =>
  coilemur(PULLS_KEYS, {
    ...{ at: BY_THE_PIPE, facing: "left", mood: "happy", mouth: "open" },
    behind: badgeStuck(ready.staff.badge, PULLS_KEYS),
    arms: both(SIDE.farReaches, SIDE.reaches),
    ...look,
  });
/** As shot 60 ends; as it begins no arm is round the pipe. */
const holdsOn = (ready: RoofThings): Thing =>
  roundThePipe(
    { x: 0.6, y: 0 },
    {
      ...{ at: VENT_PIPE, low: 0, open: 1.25, leans: 3.4 },
      arms: Array<number>(HUGGERS).fill(1),
      keys: {
        ...{ art: scaled(ready.staff.keys, KEYS_SIZE), swings: -96 },
        grip: 0.55,
      },
    },
  );

/** Shot 56: behind Coilemur's tail, on its way between the tank and the
 *  parapet. */
export const alongParapet = (x: number) =>
  lowBy({ x, y: 0.4, up: 0.9 }, 2.4, -2.5, 900);
/** Shots 60 and 62: the heap left, Coilemur before its house right. */
export const ALL_OF_IT = along(2.65, 3.1, { y: -0.72, horizon: 640 });
/** Shot 59b: what little is seen past the heap, from as near. */
export const KEYS_NEAR = along(0.9, 0.9, {
    ...{ y: -2.01, horizon: 725 },
    eye: { x: 3.1, y: -2.1, up: 0.26 },
  }),
  /** So near the heap's foot is under the picture. */
  KEYS_NEARER = {
    ...{ nearer: { size: 2.6, x: -411, y: -1223 }, deep: 260 },
  } as const;
/** Shot 55. */
export const AT_THE_CAB = along(-7.6, 3.4, {
  ...{ y: -0.75, horizon: 700 },
  eye: { x: 0.2, y: -0.2, up: 1.05 },
});
export const SECOND_VISITOR: readonly RoofShot[] = [
  {
    shot: 55,
    lens: AT_THE_CAB,
    state: { ...MORNING, sunk: 0 },
    staged: (ready) => ({
      who: [
        ...riders(ready, 0),
        {
          ...{ id: "coilemur", facing: "up", without: ["tail"] },
          at: { x: -6.6, y: -1.35, up: 0 },
          before: [coilTail(FROM_BEHIND)],
          arms: both(FRONT.up),
          act: (s) => tilts(s, 4),
        },
      ],
      box: boxInCab(0, AT_THE_CAB),
    }),
  },
  {
    shot: 56,
    lens: alongParapet(FAR_OFF.x),
    state: MORNING,
    staged: ({ staff }) => ({ who: [], before: badgeOnTip(staff.badge) }),
  },
  {
    shot: 57,
    lens: FROM_THE_FLOOR,
    state: { ...MORNING, washingIn: true, sunk: CAB_SUNK.beyond.from },
    staged: (ready) => ({
      who: [
        coilemur(WITH_BADGE, {
          ...{ facing: "left", at: FAR_OFF, mood: "surprised" },
          ...{
            mouth: "small",
            behind: badgeStuck(ready.staff.badge, WITH_BADGE),
          },
          act: (s) => leansBack(s, 3),
        }),
      ],
      things: [inkOnFloor(SPILLS)],
      before: underTheTank({ open: 0 }),
    }),
  },
  {
    shot: 58,
    lens: FROM_THE_FLOOR,
    state: { ...MORNING, washingIn: true, sunk: CAB_SUNK.beyond.to },
    staged: (ready) => ({
      who: [
        coilemur(WITH_BADGE, {
          ...{ at: FAR_OFF, mood: "surprised", mouth: "small" },
          behind: badgeStuck(ready.staff.badge, WITH_BADGE),
          arms: both(FRONT.hangs),
        }),
      ],
      things: [inkOnFloor(SPILLS)],
      before: underTheTank({
        ...{ open: 0.85, palm: { out: 1, turned: 1 } },
        keys: { art: ready.staff.keys, swings: 0, out: 1 },
      }),
    }),
  },
  {
    shot: 59,
    lens: NEARER,
    state: { ...MORNING, washingIn: true, sunk: CAB_SUNK.beyond.to },
    staged: (ready) => ({
      who: [
        coilemur(WITH_BADGE, {
          ...{ at: FAR_OFF, mood: "happy", says: "wide" },
          behind: badgeStuck(ready.staff.badge, WITH_BADGE),
          arms: both(FRONT.up),
          act: (s) => tilts(s, -4),
        }),
      ],
      before: underTheTank({
        ...{ open: 0.85, palm: { out: 1, turned: 1 }, nearer: ARM_NEARER },
        keys: { art: ready.staff.keys, swings: 0, out: 1 },
      }),
    }),
  },
  {
    shot: 59.5,
    lens: KEYS_NEAR,
    state: { ...MORNING, washingIn: true, sunk: CAB_SUNK.beyond.to },
    staged: ({ staff }) => ({
      who: [],
      before: underTheTank({
        ...{ open: 0.85, palm: { out: 1, turned: 1 }, ...KEYS_NEARER },
        keys: { art: staff.keys, swings: 0, out: 1 },
      }),
    }),
  },
  ...([60, 62] as const).map((shot) => ({
    ...{ shot, lens: ALL_OF_IT },
    state: { ...MORNING, sunk: CAB_SUNK.farOff.to, pipeLeans: 3.4 },
    staged: (ready: RoofThings) => ({
      who: [byThePipe(ready, {})],
      things: [holdsOn(ready)],
    }),
  })),
];
