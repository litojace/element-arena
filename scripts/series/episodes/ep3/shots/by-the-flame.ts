/** Shots 37 and 39 to 46: the whole city is dark, and four friends sit round
 *  Pyranda's tail. (38, the wall alone, is cast/cast-page.ts.) */
import { arm, both, FRONT, OFFERED_NUT } from "../../../engine/arm-poses";
import { sittingLegsToUs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import type { Place } from "../../ep2/kitchen/lens";
import { CM, type Lit } from "../../ep2/kitchen/surfaces";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { foldedQuilt, QUILT_TALL } from "../props/folded-quilt";
import { hatOn } from "../props/hat-on";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";
import type { RoofThings } from "../props/roof-things";
import { upright } from "../roof/placed-art";
import { BY_THE_FLAME, type Night } from "../roof/night";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

const Y = 0;
/** The flame is on Pyranda's tail here, and shines from there. */
export const DARK: Night = { ...BY_THE_FLAME, flame: 0.42, flameGlow: 0 };
const firelight = ({ x, y, up }: Place, power = 1): Lit => ({
  at: { x, y: y + 0.35, up },
  ...{ color: [1.5, 0.78, 0.34], reach: 2.1, power },
});
/** Behind it, short, where others sit close. */
const TUCKED: CoilTail = {
  spine: [
    [0, 0, 8],
    [24, 4, 9.2],
    [48, 14, 9.8],
    [66, 22, 9.8],
    [84, 12, 9.6],
    [90, -6, 9.4],
  ],
  turns: 7,
};
/** Its biggest one, on both its paws, clear of its chin and its coat. */
export const HELD_OUT = {
  ...OFFERED_NUT,
  big: 5.4,
  sunk: 0,
  out: -18,
} as const;
/** Its two arms then, side by side, past the bell on Coilemur's tail. */
export const HOLDS_OUT = {
  far: { upper: 66, fore: 84 },
  near: { upper: 66, fore: 78 },
} as const;
const NUT_HELD_OUT: Actor["arms"] = [
  arm("armL", HOLDS_OUT.far),
  { ...arm("armR", HOLDS_OUT.near), nut: HELD_OUT, layer: "over" },
];
/** Where Pyranda is once it has scooted up to hold it out. */
export const GIVES_FROM = 7.46;
type Look = Partial<Actor> & Pick<Actor, "at">;
const sitting = (id: Actor["id"], look: Look): Actor => ({
  ...{ id, facing: "down", sits: 1, legs: sittingLegsToUs() },
  ...look,
});
const tailAndThings = (metal: RoofThings["metal"], tail: CoilTail) => [
  coilTail(tail),
  stuckOn(tail, [
    { art: metal.bucket, along: 0.5, off: [0, -12], turn: 14 },
    { art: metal.umbrella, along: 0.62, off: [-8, -34], turn: 16 },
    { art: metal.spoon, along: 0.84, off: [2, -10], turn: 38 },
    { art: metal.bell, along: 0.94, off: [-11, 12], turn: 12 },
  ]),
];
/** On the folded quilt, from the first shot by the flame to the last. */
const coilemur = (
  metal: RoofThings["metal"],
  { raised = 0, ...look }: Look & { raised?: number },
) =>
  sitting("coilemur", {
    without: ["tail"],
    behind: tailAndThings(metal, TUCKED),
    ...look,
    at: { ...look.at, up: (QUILT_TALL + raised) / CM },
  });
export const quiltUnder = (x: number) => foldedQuilt({ x, y: Y - 0.01, up: 0 });
const pyranda = (look: Look): Actor => ({
  ...{ id: "pyranda", facing: "right", sits: 1, tail: TAILS.pleased },
  ...look,
});
const mossloth = (look: Look): Actor => ({
  ...{ id: "mossloth", facing: "down", mood: "gentle", mouth: "shut" },
  ...look,
});
const voltkit = (hat: RoofThings["hat"], look: Look): Actor => ({
  ...{ id: "voltkit", facing: "down", before: [hatOn(hat)] },
  ...look,
});
/** So many cm higher than it sits: up on its knees, to lean on the lid. */
const KNEELS = 6;
const LEANS = { upper: 48, fore: -40 } as const;
/** The box stands before the quilt on the floor: its chin is on the lid, both
 *  paws lie flat there, 9 rig units to each side (block-out/README.md). */
const chinOnLid = (
  metal: RoofThings["metal"],
  tail: CoilTail,
  above: number,
): Partial<Actor> & { raised: number } => ({
  without: ["tail", ...HEAD_PARTS],
  behind: tailAndThings(metal, tail),
  box: {
    x: 0,
    up: -QUILT_TALL - 3 - KNEELS,
    view: { turn: 0, above },
    before: true,
  },
  raised: KNEELS,
  arms: both(LEANS),
  before: [raisedHead(0, above < 10 ? 4 : 0)],
});

/** Where each sits round the flame, from shot 37 to 41. */
export const CAMP = {
  mossloth: { x: 4.95, y: Y - 0.35, up: 0 },
  voltkit: { x: 5.62, y: Y, up: 0 },
  coilemur: { x: 6.42, y: Y, up: 0 },
  pyranda: { x: 7.5, y: Y + 0.15, up: 0 },
} as const;
const huddled = (
  { hat, metal }: RoofThings,
  { volt = {}, coil = {}, pyra = {} }: Record<string, Partial<Actor>> = {},
): Actor[] => [
  mossloth({
    ...{ facing: "right", at: CAMP.mossloth, layer: -1 },
  }),
  voltkit(hat, {
    ...{ at: CAMP.voltkit, sits: 1, legs: sittingLegsToUs() },
    ...{ arms: both(FRONT.lap), tail: TAILS.low, ...volt },
  }),
  coilemur(metal, {
    ...{ at: CAMP.coilemur, mood: "sad", layer: 1 },
    ...chinOnLid(metal, TUCKED, 6),
    ...coil,
  }),
  pyranda({ at: CAMP.pyranda, layer: 2, ...pyra }),
];
const TAIL_FLAME = { x: 7, y: Y + 0.3, up: 0.35 } as const;

/** Shots 42 to 44: the box on the floor between the two. */
export const PAIR = {
    ...{ voltkit: 4.7, mossloth: 5.42, box: 6.02 },
    ...{ coilemur: 6.62, pyranda: 7.5 },
  } as const,
  ON_FLOOR = { turn: -18, above: 7 } as const,
  PAIR_LIGHT = firelight({ x: 6.6, y: Y + 0.5, up: 0.6 }, 1.05);
/** One camera for shots 43 and 44: no cut between them. */
const AT_THE_BOX = facing(PAIR.box + 0.08, 2.06, { y: Y, horizon: 345 });
/** Shot 39: where the thick drop hangs from the rain pipe. */
export const DROP_SHINES = 0.6;
export const DROPS_AT = { x: 5.32, y: -1.66, up: 2.66 } as const;
/** `aside`: so far to its right still. */
export const boxBetween = (out = 0, aside = 0) => ({
  ...{ x: PAIR.box + aside, y: Y + 0.25, up: 0 },
  seen: {
    view: ON_FLOOR,
    ...(out ? { plank: { side: "left", out } as const } : {}),
  },
});

export const AROUND_THE_FLAME: readonly RoofShot[] = [
  {
    shot: 37,
    lens: facing(6.26, 3.6, { y: Y, horizon: 640 }),
    state: { night: DARK },
    staged: (ready) => ({
      who: huddled(ready, { volt: { mood: "worried" } }),
      things: [quiltUnder(CAMP.coilemur.x)],
      lights: [firelight(TAIL_FLAME)],
    }),
  },
  {
    shot: 39,
    lens: facing(6.4, 3.8, { y: Y, horizon: 665 }),
    state: { night: DARK },
    staged: (ready) => ({
      who: huddled(ready, {
        volt: { gaze: "up-left", mouth: "small" },
        coil: { mood: "normal", gaze: "up-left", mouth: "small" },
        pyra: {
          ...{ facing: "down", gaze: "up-left", mouth: "small" },
          ...{ legs: sittingLegsToUs(), tail: TAILS.low },
        },
      }),
      things: [
        quiltUnder(CAMP.coilemur.x),
        (lens) => [
          upright(lens, ready.drop, {
            ...{ at: { ...DROPS_AT, up: 1.62 }, own: DROP_SHINES },
          }),
        ],
      ],
      lights: [firelight({ ...TAIL_FLAME, x: 7.6 })],
    }),
  },
  {
    // All sit where 39 has them; of Voltkit an ear at most is in it.
    shot: 40,
    lens: facing(7.05, 2.2, { y: Y, horizon: 1235 - (1080 * 1.75) / 2.2 }),
    state: { night: DARK },
    staged: (ready) => ({
      who: huddled(ready, {
        coil: { gaze: "down", says: "half" },
        pyra: { facing: "left" },
      }),
      things: [quiltUnder(CAMP.coilemur.x)],
      lights: [firelight({ x: 7.4, y: Y + 0.4, up: 0.5 })],
    }),
  },
  {
    // Mossloth where shot 39 has it, and Coilemur's ear and the box where shot
    // 40 has them: nobody has gone.
    shot: 41,
    lens: facing(5.3, 1.85, { y: Y, horizon: 330 }),
    state: { night: DARK },
    staged: (ready) => ({
      who: huddled(ready, {
        volt: {
          ...{ mood: "ashamed", gaze: "left" },
          arms: [arm("armL", FRONT.lap), arm("armR", FRONT.up)],
          before: [hatOn(ready.hat, { turn: 24 })],
          act: (s) => tilts(s, -4),
        },
        pyra: { facing: "left" },
      }),
      things: [quiltUnder(CAMP.coilemur.x)],
      lights: [firelight(TAIL_FLAME)],
    }),
  },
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
          ...{ at: { x: PAIR.voltkit, y: Y - 0.3, up: 0 }, layer: -1 },
          ...{ gaze: "right", mouth: "flat" },
        }),
        coilemur(metal, {
          ...{ at: { x: PAIR.coilemur, y: Y, up: 0 }, mood: "sad" },
          ...{ gaze: "left", arms: both(FRONT.lap) },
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
          ...{ says: "wide", gaze: "left", arms: both(FRONT.shows) },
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
    lens: facing(6.1, 3.86, { y: Y, horizon: 640 }),
    state: { night: DARK },
    staged: ({ hat, metal }) => ({
      who: [
        voltkit(hat, {
          ...{ at: { x: PAIR.voltkit, y: Y - 0.1, up: 0 }, mood: "normal" },
          ...{ gaze: "right", says: "half", tail: TAILS.low },
          arms: both(FRONT.hangs),
          act: (s) => tilts(s, 5),
        }),
        sitting("mossloth", {
          ...{ at: { x: PAIR.mossloth, y: Y, up: 0 }, leaves: true },
          ...{ mood: "gentle", mouth: "shut", gaze: "left" },
        }),
        coilemur(metal, {
          ...{
            at: { x: PAIR.coilemur, y: Y, up: 0 },
            mood: "worried",
            gaze: "left",
          },
          ...{ mouth: "small", arms: both(FRONT.lap) },
        }),
        pyranda({
          ...{ facing: "left", at: { x: GIVES_FROM, y: Y, up: 0 }, layer: 2 },
          arms: NUT_HELD_OUT,
        }),
      ],
      things: [quiltUnder(PAIR.coilemur)],
      box: boxBetween(),
      lights: [firelight({ x: 7, y: Y + 0.4, up: 0.5 })],
    }),
  },
];
