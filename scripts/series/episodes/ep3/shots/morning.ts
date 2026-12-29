/** Shots 48 to 54: the pale morning. The 8 has become a 7 while Pyranda kept
 *  watch, and Coilemur gives the box back. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { coilTail, type CoilTail } from "../props/coil-tail";
import { foldedQuilt } from "../props/folded-quilt";
import { asWorn, hatOn } from "../props/hat-on";
import { oneEyeShut } from "../props/one-eye-shut";
import type { RoofThings } from "../props/roof-things";
import { DAWN } from "../roof/night";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import { facing } from "../roof/views";
import { ASLEEP_ON_TAIL } from "./asleep-on-tail";
import type { RoofShot } from "./shot";

const MORNING = { night: DAWN } as const;
const Y = 0;
/** They sleep on where the night left them. */
const asleep = (ready: RoofThings) => ASLEEP_ON_TAIL.staged(ready);
const BOX_PLACE = { x: 5.66, y: 1.55 } as const;
/** Awake at last, right behind the box: it kept watch all night. */
const onGuard = (look: Partial<Actor>): Actor => ({
  ...{ id: "pyranda", facing: "down", tail: TAILS.stiff, layer: 3 },
  at: { x: 6.3, y: BOX_PLACE.y - 0.35, up: 0 },
  ...look,
});
/** The place by the bricks where all have stood up. */
const QUILT = foldedQuilt({ x: 8.35, y: -0.75, up: 0 });
const box = (x: number, y: number) => ({
  ...{ x, y, up: 0 },
  seen: { view: { turn: -18, above: 7 } },
});

/** At rest again, all of the metal shaken off. */
const SHAKEN: CoilTail = {
  spine: [
    [0, 0, 8],
    [20, 6, 9.2],
    [42, 0, 9.8],
    [58, -16, 10],
    [78, -20, 10],
    [94, -8, 9.8],
    [106, -20, 9.4],
  ],
  turns: 9,
};
/** Straight up from behind its back, like an exclamation point. */
const BOLT_UPRIGHT: CoilTail = {
  spine: [
    [0, 0, 8],
    [40, 2, 9.2],
    [68, -12, 9.8],
    [76, -44, 10],
    [76, -84, 10],
    [76, -124, 10],
    [76, -160, 9.6],
  ],
  turns: 13,
};
const coilemur = (tail: CoilTail, look: Partial<Actor>): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  ...{ at: { x: 7, y: Y, up: 0 }, behind: [coilTail(tail)] },
  ...look,
});
/** In the air, on its way down: its shadow waits for it. */
const falls =
  (
    art: RoofThings["metal"]["bucket"],
    [x, up]: readonly [number, number],
    turn: number,
  ): Thing =>
  (lens) => [
    shadowUnder(lens, { x, y: Y + 0.3, up }, [40, 24]),
    upright(lens, art, { at: { x, y: Y + 0.3, up }, turn, layer: 4 }),
  ];

export const MORNING_SHOTS: readonly RoofShot[] = [
  {
    shot: 48,
    lens: facing(4.95, 5, { y: 0, horizon: 760 }),
    state: { night: { ...DAWN, rows: [1, 1, 0.55, 0.15, 0] } },
    staged: asleep,
  },
  {
    shot: 49,
    lens: facing(5.75, 1.6, { y: BOX_PLACE.y, horizon: 330 }),
    state: MORNING,
    staged(ready) {
      const { who, ...rest } = asleep(ready);
      return {
        ...rest,
        who: [
          ...who.filter(({ id }) => id !== "pyranda"),
          onGuard({
            ...{ at: { x: 5.86, y: 1.1, up: 0 }, mood: "worried" },
            ...{ gaze: "down-left", mouth: "small" },
            arms: both(FRONT.hangs),
          }),
        ],
      };
    },
  },
  {
    shot: 50,
    lens: facing(5.86, 1.9, { y: BOX_PLACE.y, horizon: 360 }),
    state: MORNING,
    staged(ready) {
      const { who, ...rest } = asleep(ready);
      return {
        ...rest,
        who: [
          ...who.flatMap((it): Actor[] =>
            it.id === "pyranda"
              ? []
              : it.id === "mossloth"
                ? [
                    {
                      ...it,
                      ...{ without: ["eyes"], act: (s) => tilts(s, 5) },
                      before: [
                        oneEyeShut({
                          ...{ side: "left", aside: 13, up: 4.6, half: 6.4 },
                        }),
                      ],
                    },
                  ]
                : [it],
          ),
          onGuard({
            ...{ mood: "surprised", says: "wide" },
            arms: both({ upper: 78, fore: 168 }).map((it) => ({
              ...it,
              layer: "over" as const,
            })),
          }),
        ],
      };
    },
  },
  {
    shot: 51,
    lens: facing(7, 3, { y: Y, horizon: 640 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
      who: [
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
          ...{ at: { x: 6.3, y: Y - 0.1, up: 0 }, mood: "happy" },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
        coilemur(SHAKEN, {
          ...{ mood: "happy", mouth: "open", arms: both(FRONT.shows) },
          act: (s) => tilts(s, -6),
        }),
        {
          ...{ id: "pyranda", facing: "left", tail: TAILS.pleased },
          ...{ at: { x: 8.02, y: Y - 0.1, up: 0 }, layer: 1 },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
      things: [
        QUILT,
        falls(metal.bucket, [7.62, 0.34], 28),
        falls(metal.umbrella, [7.36, 1.12], -38),
        falls(metal.spoon, [7.66, 0.78], 52),
        falls(metal.bell, [6.62, 1.12], -20),
        (lens) => [
          shadowUnder(lens, { x: 6.68, y: Y + 0.42, up: 0 }, [40, 20]),
          upright(lens, asWorn(hat), {
            ...{ at: { x: 6.68, y: Y + 0.45, up: 0.05 }, turn: 78, layer: 3 },
          }),
        ],
      ],
      box: box(5.78, Y + 0.1),
    }),
  },
  {
    shot: 52,
    lens: facing(6.92, 2.2, { y: Y, horizon: 500 }),
    state: MORNING,
    staged: () => ({
      who: [
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
          ...{ at: { x: 6.36, y: Y - 0.05, up: 0 }, mood: "gentle" },
          ...{ gaze: "right", mouth: "shut", layer: 2 },
          arms: [
            arm("armL", SIDE.farReaches),
            { ...arm("armR", SIDE.offers), layer: "over" },
          ],
        },
        coilemur(SHAKEN, {
          ...{ facing: "left", at: { x: 7.56, y: Y, up: 0 } },
          ...{ mood: "gentle", gaze: "left", says: "half", layer: 1 },
          box: { x: -39, up: 4, view: { turn: 14, above: 5 } },
          arms: [
            arm("armL", SIDE.farHolds),
            { ...arm("armR", SIDE.offers), layer: "over" },
          ],
          act: (s) => bows(s, 3),
        }),
      ],
      things: [QUILT],
    }),
  },
  {
    shot: 53,
    lens: facing(6.75, 1.9, { y: Y, horizon: 420 }),
    state: MORNING,
    staged: ({ hat }) => ({
      who: [
        {
          ...{ id: "voltkit", facing: "down", tail: TAILS.low },
          ...{ at: { x: 6.95, y: Y, up: 0 }, mood: "gentle", says: "half" },
          arms: [
            arm("armL", FRONT.hangs),
            { ...arm("armR", { upper: 78, fore: 152 }), layer: "over" },
          ],
          before: [hatOn(hat, { x: -2, turn: 8 })],
          act: (s) => tilts(s, 4),
        },
      ],
      things: [QUILT],
      box: box(6.3, Y + 0.3),
    }),
  },
  {
    shot: 54,
    lens: facing(7.1, 2.3, { y: Y, horizon: 620 }),
    state: MORNING,
    staged: () => ({
      who: [
        coilemur(BOLT_UPRIGHT, {
          ...{ mood: "surprised", mouth: "open" },
          arms: both(FRONT.startled),
        }),
      ],
      things: [QUILT],
    }),
  },
];
