/** Shots 29 to 34: "Got it!", three times, and then Mossloth. From the shore's
 *  snowbank on everything goes from left to right. */
import { both } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { ALL_PARTS } from "../../../engine/parts-shown";
import { ANKLE_FLAT, HIPS, type LegPose } from "../../../engine/legs";
import { leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { HEAD_PARTS } from "../../ep3/props/raised-head";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { SNOWMAN } from "../lake/map";
import { heapAt } from "../lake/snow";
import { drawnAt } from "../lake/shore-things";
import { facing } from "../lake/views";
import { blackIce } from "../props/black-ice";
import { glides } from "../props/glide";
import { CARROT_ON, MAT_ON } from "../props/race-finds";
import { paintFrostBreath } from "../props/frost";
import { boxStands } from "./box-stands";
import { ABOVE, glacelle } from "./last-door";
import type { LakeShot } from "./shot";
import { RUNS, RUNS_UP, walks } from "./walking";

const seen = (turn: number, above: number = ABOVE) => ({
  view: { turn, above },
});
/** Both mitts out at the box, one a little over the other. */
const GRABS = both({ upper: 74, fore: 92 }, { upper: 88, fore: 104 });

/** It squirts out between them, turned by the clap. */
const OFF_AGAIN = { x: 0.4, y: 0.1, up: 0, seen: seen(-24) };

/** Out in the dark middle, all at one depth and what is behind them. */
const DARK = { y: -1.35, behind: -2.2 } as const;
/** Mossloth, its arms hanging, not quite asleep: so it slides, whichever way
 *  it is turned. */
const statue = (more: Pick<Actor, "facing" | "at">): Actor => ({
  ...{ id: "mossloth", leaves: true, mouth: "shut" },
  act: (s) => s.shut(0.5),
  ...more,
});

/** A bank of snow that somebody is up to the chin in, before it. */
const paintBank = () =>
  drawnAt({ x: -86, y: -34, w: 172, h: 44 }, 6, (c) => {
    heapAt(c, -34, 0, 46, 21);
    heapAt(c, 38, 0, 44, 18);
    heapAt(c, 0, 3, 60, 20);
  });
const inTheDrift = { x: -1.2, y: -1.5 } as const;
const snowbank: Thing = (lens) => [
  upright(lens, paintBank(), { at: { ...inTheDrift, up: 0 }, layer: 9 }),
];
/** The birthday hat came down on the snowman's top hat, askew. */
const HAT_ON_HAT = { up: 1.655, turn: -9, x: -0.02 } as const;

/** Its underside is in its own shade: light enough to see bare boards. */
const UNDERSIDE = { share: 0.95, by: [1.5, 1.4, 1.5] } as const;

/** One foot far out before it, the other drawn up: a kick in the air. */
const KICKS: LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -2.4, y: HIPS.up } },
    foot: { x: -9, y: ANKLE_FLAT + 1 },
    ...{ knee: 1, toes: 1, sole: 0.7, near: false },
  },
  {
    ...{ leg: "legR", hip: { x: 3.4, y: HIPS.up } },
    foot: { x: 17, y: ANKLE_FLAT + 6 },
    ...{ knee: -1, toes: 1, sole: -0.9, near: true },
  },
];

export const THE_RACE: readonly LakeShot[] = [
  {
    // The mitts close on its corner, and it is off.
    shot: 29,
    lens: facing(0.86, 2.5, { feet: 1130, down: ABOVE }),
    staged: ({ hat }) => ({
      box: boxStands(OFF_AGAIN).box,
      boxInFog: 0.06,
      who: [
        {
          ...{ id: "voltkit", facing: "left", at: { x: 1.08, y: 0.16, up: 0 } },
          ...walks("voltkit", 0.25, "left"),
          ...{ arms: GRABS, says: "wide", tail: TAILS.streams },
          before: [hat.left],
          act: (s) => leansBack(s, -15),
        },
      ],
      things: [
        ...boxStands(OFF_AGAIN).things,
        glides({ x: 1.16, y: 0.16, up: 0 }, "left"),
      ],
    }),
  },
  {
    shot: 30,
    lens: facing(-1.98, 2.3, { y: -1.6, feet: 1120, down: 5 }),
    staged: ({ hatArt }) => ({
      noNose: true,
      who: [
        {
          ...{ id: "voltkit", facing: "down", arms: [] },
          at: { ...inTheDrift, up: -0.11 },
          without: ALL_PARTS.filter((it) => !HEAD_PARTS.includes(it)),
          ...{ mouth: "small", before: [CARROT_ON.down] },
        },
      ],
      things: [
        snowbank,
        (lens) => [
          upright(lens, hatArt, {
            at: {
              ...{ x: SNOWMAN.x + HAT_ON_HAT.x, y: SNOWMAN.y },
              up: HAT_ON_HAT.up,
            },
            ...{ turn: HAT_ON_HAT.turn, layer: 2 },
          }),
        ],
      ],
    }),
  },
  {
    // We lie under the ramp: of the box only its bare underside.
    shot: 31,
    lens: facing(13.05, 3.2, { y: -1, feet: 1190, down: -1.4 }),
    staged: () => ({
      doorOpen: 0.45,
      box: {
        ...{ x: 13.17, y: 0.4, up: 1.2, tilt: -10 },
        seen: seen(16, -84),
        spared: UNDERSIDE,
      },
      who: [
        {
          ...{ id: "voltkit", facing: "right", tilt: -24 },
          at: { x: 12.52, y: 0.4, up: 0.8 },
          ...{
            legs: KICKS,
            says: "wide",
            tail: { bends: [6, 8, 0, 8, 40], edge: 0 },
          },
          arms: both({ upper: 60, fore: 96 }, { upper: -50, fore: -20 }),
          before: [CARROT_ON.right],
        },
      ],
    }),
  },
  {
    // Past the box; its shoulder grazes whoever stands behind it.
    shot: 33,
    lens: facing(21.48, 3.2, { y: DARK.y, feet: 1120, down: ABOVE }),
    staged: () => {
      const { things, box } = boxStands({
        ...{ x: 20.3, y: DARK.y, up: 0, seen: seen(-14) },
      });
      return {
        box,
        who: [
          glacelle({
            ...{ at: { x: 21.02, y: DARK.behind, up: 0.16 }, facing: "right" },
            ...{ says: "round", act: (s) => leansBack(s, -10) },
          }),
          statue({ facing: "left", at: { x: 21.98, y: DARK.y, up: 0 } }),
          {
            ...{ id: "voltkit", facing: "right", tail: TAILS.streams },
            at: { x: 22.46, y: DARK.y - 0.3, up: 0.01 },
            ...walks("voltkit", 0.25),
            ...{ arms: GRABS, says: "wide", before: [MAT_ON.right] },
            act: (s) => leansBack(s, -16),
          },
        ],
        things: [
          ...things,
          blackIce({ x: 21.95, y: DARK.y, wide: 2.6, deep: 1 }),
          glides({ x: 22.36, y: DARK.y - 0.3, up: 0 }, "right"),
          (lens) => [
            upright(lens, paintFrostBreath([10, 50]), {
              at: { x: 21.17, y: DARK.behind + 0.02, up: 0.62 },
              ...{ layer: 6, spared: { share: 1, by: [0.74, 0.88, 1.12] } },
            }),
          ],
        ],
      };
    },
  },
  {
    // Like a statue on a music box; Pyranda runs and gets nowhere.
    shot: 34,
    lens: facing(22.7, 3.9, { y: DARK.y, feet: 1120, down: ABOVE }),
    staged: () => {
      const { things, box } = boxStands({
        ...{ x: 21.12, y: DARK.y, up: 0, seen: seen(16) },
      });
      return {
        box,
        who: [
          glacelle({
            at: { x: 21.92, y: DARK.behind, up: 0.16 },
            ...{ facing: "right", mouth: "small" },
          }),
          statue({ facing: "down", at: { x: 22.72, y: DARK.y, up: 0 } }),
          {
            ...{ id: "pyranda", facing: "right", tail: TAILS.streams },
            at: { x: 23.82, y: DARK.behind + 0.25, up: RUNS_UP },
            ...{ ...RUNS, mood: "determined", mouth: "open" },
            arms: both({ upper: 40, fore: 96 }, { upper: -40, fore: 30 }),
            act: (s) => leansBack(s, -12),
          },
        ],
        things: [
          ...things,
          blackIce({ x: 22.75, y: DARK.y + 0.02, wide: 3.7, deep: 1.1 }),
          glides({ x: 23.72, y: DARK.behind + 0.25, up: 0 }, "right", {
            ...{ sparks: false, seed: 9 },
          }),
        ],
      };
    },
  },
];
