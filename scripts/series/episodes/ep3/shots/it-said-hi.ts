/** Shots 42 to 46: the box on the floor between Mossloth and Coilemur. It says
 *  hi, Pyranda gives its chestnut, and Voltkit stays. */
import { arm, both, FRONT, OFFERED_NUT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { facing } from "../roof/views";
import {
  coilemur,
  DARK,
  firelight,
  pyranda,
  quiltUnder,
  sitting,
  voltkit,
  Y,
} from "./by-the-flame";
import type { RoofShot } from "./shot";
import { LOOKS_UP, roundTheBox, tailAtRest } from "./tail-at-rest";
import { nutInMitts } from "../props/nut-in-mitts";
import { slidOut } from "../props/tail-slides";

/** Its biggest one, on both its paws, clear of its chin and its coat. */
export const HELD_OUT = {
  ...OFFERED_NUT,
  big: 5.4,
  sunk: 0.74,
  out: -76,
} as const;
/** Its two arms then, side by side, past the bell on Coilemur's tail. */
export const HOLDS_OUT = {
  far: { upper: 70, fore: 88 },
  near: { upper: 72, fore: 82 },
} as const;
export const NUT_HELD_OUT: Actor["arms"] = [
  arm("armL", HOLDS_OUT.far),
  { ...arm("armR", HOLDS_OUT.near), nut: HELD_OUT, layer: "over" },
];
/** Where Pyranda is once it has scooted up to hold it out. */
export const GIVES_FROM = 7.52;
/** Shots 42 to 44: the box on the floor between the two. */
export const PAIR = {
    ...{ voltkit: 4.8, mossloth: 5.42, box: 6.02 },
    ...{ coilemur: 6.62, pyranda: 7.5 },
  } as const,
  ON_FLOOR = { turn: -18, above: 7 } as const,
  PAIR_LIGHT = firelight({ x: 6.6, y: Y + 0.5, up: 0.6 }, 1.05);
/** Where Voltkit stands, and then sits. */
export const STANDS = { x: PAIR.voltkit, y: Y - 0.25 } as const;
/** One camera for shots 43 and 44: no cut between them. */
const AT_THE_BOX = facing(PAIR.box + 0.08, 2.06, { y: Y, horizon: 345 });
/** `aside`: so far to its right still. */
export const boxBetween = (out = 0, aside = 0) => ({
  ...{ x: PAIR.box + aside, y: Y + 0.25, up: 0 },
  seen: {
    view: ON_FLOOR,
    ...(out ? { plank: { side: "left", out } as const } : {}),
  },
});

const COILEMUR = { x: PAIR.coilemur, y: Y } as const;
/** How far its tail's end is out round the box, as a share of the way to
 *  Voltkit's feet: on the quilt's edge, and by the box's front corner. */
export const OUT = { edge: 0.42, corner: 0.56 } as const;
const FOUR = facing(6.1, 3.86, { y: Y, horizon: 640 });
export const TO_ITS_FEET = {
  44: roundTheBox(AT_THE_BOX, COILEMUR, STANDS),
  46: roundTheBox(FOUR, COILEMUR, STANDS),
} as const;

export const IT_SAID_HI_SHOTS: readonly RoofShot[] = [
  {
    shot: 42,
    lens: facing(6.12, 4, { y: Y, horizon: 600 }),
    state: { night: DARK },
    staged: ({ hat, metal }) => ({
      who: [
        sitting("mossloth", {
          ...{ at: { x: PAIR.mossloth, y: Y, up: 0 }, leaves: true },
          ...{ mood: "gentle", mouth: "shut", layer: 2 },
        }),
        voltkit(hat, {
          ...{ at: { ...STANDS, up: 0 }, layer: -1 },
          ...{ gaze: "right", mouth: "flat" },
        }),
        coilemur(metal, {
          ...{ at: { x: PAIR.coilemur, y: Y, up: 0 }, mood: "sad" },
          ...{ gaze: "left", arms: both(FRONT.lap) },
          behind: tailAtRest(metal, { end: LOOKS_UP }),
        }),
        pyranda({ facing: "left", at: { x: PAIR.pyranda, y: Y, up: 0 } }),
      ],
      box: boxBetween(),
      things: [quiltUnder(PAIR.coilemur)],
      lights: [PAIR_LIGHT],
    }),
  },
  {
    shot: 43,
    lens: AT_THE_BOX,
    state: { night: DARK },
    staged: ({ metal }) => ({
      who: [
        sitting("mossloth", {
          ...{ at: { x: PAIR.mossloth, y: Y, up: 0 }, leaves: true },
          ...{ mood: "gentle", mouth: "shut", gaze: "right" },
        }),
        coilemur(metal, {
          ...{ at: { x: PAIR.coilemur, y: Y, up: 0 }, mood: "normal" },
          ...{ mouth: "small", gaze: "left", arms: both(FRONT.lap) },
          ...{ behind: tailAtRest(metal, { end: LOOKS_UP }), layer: 1 },
        }),
      ],
      box: boxBetween(0.7),
      things: [quiltUnder(PAIR.coilemur)],
      lights: [PAIR_LIGHT],
    }),
  },
  {
    shot: 44,
    lens: AT_THE_BOX,
    state: { night: DARK },
    staged: ({ metal }) => ({
      who: [
        sitting("mossloth", {
          ...{ at: { x: PAIR.mossloth, y: Y, up: 0 }, leaves: true },
          ...{ mood: "gentle", mouth: "shut", gaze: "right" },
        }),
        coilemur(metal, {
          ...{ at: { x: PAIR.coilemur, y: Y, up: 0 }, mood: "normal" },
          ...{ says: "wide", gaze: "left", arms: both(FRONT.shows), layer: 1 },
          behind: tailAtRest(metal, {
            end: slidOut(TO_ITS_FEET[44], OUT.corner),
          }),
        }),
      ],
      box: boxBetween(),
      things: [quiltUnder(PAIR.coilemur)],
      lights: [PAIR_LIGHT],
    }),
  },
  {
    shot: 45,
    lens: facing(6.94, 2.56, { y: Y, horizon: 400 }),
    state: { night: DARK },
    staged: ({ metal }) => ({
      who: [
        // (Its near shoulder, at the left edge.)
        sitting("mossloth", {
          ...{ at: { x: PAIR.mossloth, y: Y, up: 0 }, leaves: true },
          ...{ mood: "gentle", mouth: "shut", gaze: "right" },
        }),
        coilemur(metal, {
          ...{ at: { x: PAIR.coilemur, y: Y, up: 0 }, mood: "normal" },
          ...{ gaze: "right", mouth: "small", arms: both(FRONT.lap) },
          ...{ behind: tailAtRest(metal, { end: LOOKS_UP }), layer: 1 },
        }),
        pyranda({
          ...{ facing: "left", at: { x: GIVES_FROM, y: Y, up: 0 }, layer: 2 },
          ...{ mood: "gentle", mouth: "shut" },
          arms: NUT_HELD_OUT,
        }),
      ],
      box: boxBetween(),
      things: [quiltUnder(PAIR.coilemur)],
      lights: [firelight({ x: 7.5, y: Y + 0.4, up: 0.6 })],
    }),
  },
  {
    shot: 46,
    lens: FOUR,
    state: { night: DARK },
    staged: ({ hat, metal }) => ({
      who: [
        voltkit(hat, {
          ...{ at: { ...STANDS, up: 0 }, mood: "normal" },
          ...{ gaze: "right", says: "half", tail: TAILS.low },
          arms: both(FRONT.hangs),
          act: (s) => tilts(s, 5),
        }),
        sitting("mossloth", {
          ...{ at: { x: PAIR.mossloth, y: Y, up: 0 }, leaves: true },
          ...{ mood: "gentle", mouth: "shut", gaze: "left" },
        }),
        coilemur(metal, {
          ...{ at: { x: PAIR.coilemur, y: Y, up: 0 }, mood: "worried" },
          ...{
            gaze: "down",
            mouth: "small",
            arms: both(FRONT.nut),
            before: [nutInMitts],
            layer: 1,
          },
          behind: tailAtRest(metal, {
            end: slidOut(TO_ITS_FEET[46], OUT.corner),
          }),
        }),
        pyranda({
          ...{ facing: "left", at: { x: GIVES_FROM, y: Y, up: 0 }, layer: 2 },
          mood: "gentle",
        }),
      ],
      things: [quiltUnder(PAIR.coilemur)],
      box: boxBetween(),
      lights: [
        { ...firelight({ x: 6.7, y: Y + 0.5, up: 0.5 }, 1.1), reach: 2.7 },
      ],
    }),
  },
];
