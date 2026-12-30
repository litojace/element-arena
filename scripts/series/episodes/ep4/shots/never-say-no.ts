/** Shots 37 to 43: Voltkit pulls the box against the one who leans on it,
 *  Glacelle would hold it fast for good, and Pyranda says no. */
import { both } from "../../../engine/arm-poses";
import { HIPS, type LegPose } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack } from "../../ep2/cast/leaning";
import { SPARED, type Actor } from "../../ep3/cast/roof-actors";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { facing } from "../lake/views";
import { curtainLight } from "../props/ember-curtain";
import { paintFrostBreath } from "../props/frost";
import { milkIce } from "../props/milk-ice";
import { REEDS_IN, reedsOnIce } from "../props/race-finds";
import { tautRope } from "../props/rope-end";
import { boxStands, FROST_LEFT, frostOn } from "./box-stands";
import { ABOVE, glacelle } from "./last-door";
import type { LakeShot } from "./shot";
import { dozes, HERE, leaning, MIDDLE } from "./stopped-trying";
import { walks } from "./walking";

export const STANDS = { ...HERE, seen: { view: { above: ABOVE } } };
/** The eye is low when the sky is to be seen. */
export const LOW = 2.5;
/** Asleep from here to the morning. */
export const sleeps = (more: Partial<Actor> = {}) =>
  leaning({ act: dozes(1), ...more });

/** Down on the ice, both soles flat on Mossloth's belly, all of it leaning away
 *  from there. (Facing left.) */
export const PUSHES_OFF: LegPose[] = [
  {
    ...{ leg: "legR", hip: { x: -4.5, y: HIPS.up - 1.7 } },
    foot: { x: -18, y: HIPS.up + 9 },
    ...{ knee: 1, toes: -1, sole: 1.15, near: false },
  },
  {
    ...{ leg: "legL", hip: { x: -2, y: HIPS.up + 1 } },
    foot: { x: -9.5, y: HIPS.up + 13.5 },
    ...{ knee: 1, toes: -1, sole: 1.15, near: true },
  },
];
export const HANGS = { x: MIDDLE.x + 1.2, up: -0.17, tilt: 64 } as const;
/** From where it leaves the rope round the box to its mitts, in cm from the
 *  box: along its front, and under Mossloth's chin. */
const ROPE = { from: [-26.5, -11], to: [80, -33] } as const;
const FROSTED = [frostOn(STANDS, FROST_LEFT)];
/** Its other end so many cm further to the right and lower. */
export const ropeTo =
  (right = 0, lower = 0): Thing =>
  (lens) => [
    upright(
      lens,
      tautRope(ROPE.from, [ROPE.to[0] + right, ROPE.to[1] + lower]),
      {
        ...{ at: { ...HERE, y: MIDDLE.y + 0.02 }, layer: 170, spared: SPARED },
      },
    ),
  ];
const rope = ropeTo();
export const pulls = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "voltkit", facing: "left", tilt: HANGS.tilt, legs: PUSHES_OFF },
  at: { x: HANGS.x, y: MIDDLE.y, up: HANGS.up },
  arms: both({ upper: 70, fore: 90 }, { upper: 62, fore: 90 }),
  tail: { bends: [14, 26, 40, 58, 80], edge: 0 },
  ...{ before: REEDS_IN.left, layer: 165 },
  // (Its chin up, clear of the sleeper's face.)
  act: (s) => bows(s, 6),
  ...more,
});

/** Where Glacelle has breathed all round Mossloth and the box. */
const MILK_AT = { x: MIDDLE.x + 0.3, y: MIDDLE.y, wide: 2.7, deep: 2.2 };
/** So much of it is laid, from the box out. */
export const milkLaid = (k: number) =>
  milkIce({ ...MILK_AT, wide: MILK_AT.wide * k, deep: MILK_AT.deep * k });
const MILK = milkLaid(1);
/** Before the box's left end, and Glacelle on the other side of the fire. */
export const P = { x: MIDDLE.x - 0.94, y: MIDDLE.y + 0.12, up: 0 } as const,
  FIRE = { x: P.x - 0.42, y: P.y + 0.16, up: 0 } as const,
  G = { x: P.x - 1.76, y: MIDDLE.y, up: 0.16 } as const;
/** Voltkit's back is to Pyranda's. */
export const BACK_TO_BACK = { ...P, x: P.x - 0.53, y: P.y - 0.08 } as const;
/** Where Voltkit steps back to as it lets go of the rope. */
export const LET_GO = { x: MIDDLE.x + 1.75, y: MIDDLE.y, up: 0 } as const;
export const LOW_FIRE = 0.3;
export const stands = (above = ABOVE) => {
  const at = { ...HERE, seen: { view: { above } } },
    { box, things } = boxStands(at);
  return { box, things: [...things, frostOn(at, FROST_LEFT), MILK] };
};
export const reaches = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "pyranda", facing: "left", at: P, tail: TAILS.stiff },
  arms: both({ upper: 66, fore: 94 }, { upper: 84, fore: 108 }),
  ...more,
});

export const NEVER_SAY_NO: readonly LakeShot[] = [
  {
    shot: 37,
    lens: facing(26.74, 2.9, { y: MIDDLE.y, feet: 1140, down: ABOVE }),
    staged: () => ({
      box: boxStands(STANDS).box,
      who: [
        sleeps(),
        // (At its hardest: teeth together, eyes narrow.)
        pulls({
          ...{ mood: "determined", mouth: "forced" },
          act: (s) => {
            bows(s, 6);
            s.shut(0.45);
          },
        }),
      ],
      things: [rope, ...FROSTED],
    }),
  },
  {
    // It breathes out; the first flower is on the box.
    shot: 38,
    lens: facing(26.28, 3.4, { y: MIDDLE.y, feet: 1120, down: ABOVE }),
    staged: () => ({
      box: boxStands(STANDS).box,
      who: [
        sleeps(),
        pulls({ mouth: "small" }),
        glacelle({
          ...{ facing: "right", mouth: "small" },
          at: { x: MIDDLE.x - 1.02, y: MIDDLE.y + 0.05, up: 0.16 },
          act: (s) => leansBack(s, -6),
        }),
      ],
      things: [
        ...[rope, ...FROSTED, MILK],
        (lens) => [
          upright(lens, paintFrostBreath([30, 22]), {
            at: { x: MIDDLE.x - 0.74, y: MIDDLE.y + 0.1, up: 0.56 },
            ...{ layer: 6, spared: { share: 1, by: [0.74, 0.88, 1.12] } },
          }),
        ],
      ],
    }),
  },
  {
    shot: 39,
    lens: facing(25.55, 5.3, { y: MIDDLE.y, feet: 1110, down: ABOVE }),
    staged: ({ emberCurtain }) => {
      return {
        box: boxStands(STANDS).box,
        who: [
          sleeps(),
          // (Stock still, on the tight rope.)
          pulls({ mouth: "small" }),
          reaches({ mood: "determined", says: "wide" }),
          glacelle({ ...{ facing: "right", at: G, mouth: "small" } }),
        ],
        things: [rope, ...FROSTED, MILK, emberCurtain(FIRE, { high: 0.72 })],
        lights: [curtainLight(FIRE)],
      };
    },
  },
  {
    shot: 40,
    lens: facing(LET_GO.x - 0.02, 1.5, {
      y: MIDDLE.y,
      feet: 1180,
      down: ABOVE,
    }),
    staged: () => ({
      who: [
        {
          ...{ id: "voltkit", facing: "left", tail: TAILS.low },
          ...{ at: LET_GO, says: "half" },
          ...{ before: REEDS_IN.left, arms: walks("voltkit", 0.5).arms },
        },
      ],
      lights: [curtainLight(FIRE, 0.6)],
    }),
  },
  {
    shot: 41,
    lens: facing(P.x + 0.08, 1.5, { y: P.y, feet: 1180, down: ABOVE }),
    staged: ({ emberCurtain }) => {
      const { box, things } = stands();
      return {
        box,
        who: [
          reaches({
            ...{ facing: "right", mood: "worried", says: "half" },
            tail: TAILS.low,
            arms: both({ upper: 20, fore: 96 }, { upper: 12, fore: 100 }),
            act: (s) => bows(s, 7),
          }),
        ],
        things: [...things, emberCurtain(FIRE, { high: LOW_FIRE })],
        lights: [curtainLight(FIRE, 0.55)],
      };
    },
  },
  {
    // Back to back; the fog lifts, and there are the stars.
    shot: 42,
    lens: facing(25.43, 3.3, { y: MIDDLE.y, feet: 1130, down: LOW }),
    staged: () => {
      const { box, things } = stands(LOW);
      return {
        box,
        who: [
          sleeps(),
          {
            ...{ id: "pyranda", facing: "right", sits: 1, mood: "worried" },
            ...{ at: { ...P, x: P.x + 0.02 }, mouth: "shut" },
            tail: { bends: [-24, -8, 0, 14, 60] },
            arms: both({ upper: 18, fore: 78 }, { upper: 22, fore: 72 }),
          },
          {
            ...{ id: "voltkit", facing: "left", sits: 1, says: "half" },
            at: BACK_TO_BACK,
            tail: { bends: [-18, 0, 30, 70, 110] },
            arms: both({ upper: 14, fore: 52 }, { upper: 22, fore: 60 }),
          },
        ],
        things: [...things, reedsOnIce({ ...P, x: P.x - 0.78, y: P.y + 0.15 })],
      };
    },
  },
  {
    shot: 43,
    lens: facing(G.x, 1.3, { y: G.y, feet: 1160, down: LOW }),
    staged: () => ({
      who: [
        glacelle({
          ...{ facing: "right", at: G, says: "half" },
          act: (s) => leansBack(s, 5),
        }),
      ],
    }),
  },
];
