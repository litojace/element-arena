/** Shots 37, 39 and 40: the whole city is dark, and four friends sit round
 *  Pyranda's tail. (38, the wall alone, is cast/cast-page.ts; from 42 on:
 *  it-said-hi.ts.) */
import { both, FRONT } from "../../../engine/arm-poses";
import { sittingLegsToUs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import type { Place } from "../../ep2/kitchen/lens";
import { CM, type Lit } from "../../ep2/kitchen/surfaces";
import type { Actor } from "../cast/roof-actors";
import { tailHolding, type CoilTail } from "../props/coil-tail";
import { foldedQuilt, QUILT_TALL } from "../props/folded-quilt";
import { hatOn, SLIPPED } from "../props/hat-on";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";
import type { RoofThings } from "../props/roof-things";
import { upright } from "../roof/placed-art";
import { BY_THE_FLAME, type Night } from "../roof/night";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

export const Y = 0;
/** The flame is on Pyranda's tail here, and shines from there. */
export const DARK: Night = { ...BY_THE_FLAME, flame: 0.42, flameGlow: 0 };
export const firelight = ({ x, y, up }: Place, power = 1): Lit => ({
  at: { x, y: y + 0.35, up },
  ...{ color: [1.5, 0.78, 0.34], reach: 2.1, power },
});
/** Behind it, short, where others sit close. */
export const TUCKED: CoilTail = {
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
export type Look = Partial<Actor> & Pick<Actor, "at">;
export const sitting = (id: Actor["id"], look: Look): Actor => ({
  ...{ id, facing: "down", sits: 1, legs: sittingLegsToUs() },
  ...look,
});
const tailAndThings = (metal: RoofThings["metal"], tail: CoilTail) =>
  tailHolding(tail, [
    { art: metal.bucket, along: 0.5, off: [2, -48], turn: 10 },
    { art: metal.umbrella, along: 0.62, off: [-22, -46], turn: 10 },
    { art: metal.spoon, along: 0.84, off: [2, -10], turn: 38 },
    { art: metal.bell, along: 0.94, off: [-11, 12], turn: 12 },
  ]);
/** On the folded quilt, from the first shot by the flame to the last. */
export const coilemur = (
  metal: RoofThings["metal"],
  {
    raised = 0,
    behind = tailAndThings(metal, TUCKED),
    ...look
  }: Look & { raised?: number },
) =>
  sitting("coilemur", {
    ...{ without: ["tail"], behind },
    ...look,
    at: { ...look.at, up: (QUILT_TALL + raised) / CM },
  });
export const quiltUnder = (x: number) => foldedQuilt({ x, y: Y - 0.01, up: 0 });
export const pyranda = (look: Look): Actor => ({
  ...{ id: "pyranda", facing: "right", sits: 1, tail: TAILS.pleased },
  ...look,
});
export const mossloth = (look: Look): Actor => ({
  ...{ id: "mossloth", facing: "down", mood: "gentle", mouth: "shut" },
  ...look,
});
export const voltkit = (hat: RoofThings["hat"], look: Look): Actor => ({
  ...{ id: "voltkit", facing: "down", before: [hatOn(hat, SLIPPED)] },
  ...look,
});
/** So many cm higher than it sits: up on its knees, to lean on the lid. */
export const KNEELS = 6;
export const LEANS = { upper: 48, fore: -40 } as const;
/** The box stands before the quilt on the floor: its chin is on the lid, both
 *  paws lie flat there, 9 rig units to each side (block-out/README.md). */
export const chinOnLid = (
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

/** Where each sits round the flame, from shot 37 to 40. */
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

/** Shot 39: where the thick drop hangs from the rain pipe. */
export const DROP_SHINES = 0.6;
export const DROPS_AT = { x: 5.32, y: -1.66, up: 2.66 } as const;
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
];
