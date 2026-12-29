/** Shots 48 to 54: the pale morning. The 8 has become a 7 while Pyranda kept
 *  watch, and Coilemur gives the box back. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { coilTail, type CoilTail } from "../props/coil-tail";
import { foldedQuilt } from "../props/folded-quilt";
import { asWorn, BACK_ON, hatOn } from "../props/hat-on";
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
/** Awake at last, up from its place at the blanket's end: it kept watch all
 *  night. Clear of the sleepers, so that all four faces show. */
const onGuard = (look: Partial<Actor>): Actor => ({
  ...{ id: "pyranda", facing: "down", tail: TAILS.stiff, layer: 3 },
  at: { x: 7.28, y: 0.5, up: 0 },
  ...look,
});
/** The place by the bricks where all have stood up. */
const QUILT = foldedQuilt({ x: 8.35, y: -0.75, up: 0 });
/** The 7 and all four of them: one steady camera, from the find to the line. */
const FOUR_AND_BOX = facing(6.23, 2.9, { y: BOX_PLACE.y, horizon: 470 });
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
  turns: 8,
};
/** Straight up from behind its back in a soft S, its end curled over. */
const BOLT_UPRIGHT: CoilTail = {
  spine: [
    [0, 0, 8],
    [40, 2, 9.2],
    [70, -10, 9.8],
    [84, -40, 10],
    [78, -74, 10],
    [68, -106, 10],
    [76, -138, 10],
    [100, -148, 9.8],
    [114, -124, 9.6],
  ],
  turns: 15,
};
const coilemur = (tail: CoilTail, look: Partial<Actor>): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  ...{ at: { x: 7, y: Y, up: 0 }, behind: [coilTail(tail)] },
  ...look,
});
type Metal = RoofThings["metal"];
/** What the tail let go of, where it comes down behind everybody: in the air
 *  in shot 51, and on the floor from then on. In champion's heights and
 *  degrees; `lies` is how high its middle is there. */
const LET_GO: readonly {
  thing: keyof Metal;
  x: number;
  y: number;
  falls: { up: number; turn: number };
  lies: { up: number; turn: number };
}[] = [
  {
    ...{ thing: "bucket", x: 7.62, y: -0.5 },
    ...{ falls: { up: 0.42, turn: 28 }, lies: { up: 0.15, turn: 97 } },
  },
  {
    ...{ thing: "umbrella", x: 7.3, y: -0.6 },
    ...{ falls: { up: 1.12, turn: -38 }, lies: { up: 0.06, turn: -84 } },
  },
  {
    ...{ thing: "spoon", x: 7.72, y: -0.4 },
    ...{ falls: { up: 0.86, turn: 52 }, lies: { up: 0.03, turn: 84 } },
  },
  {
    ...{ thing: "bell", x: 6.72, y: -0.5 },
    ...{ falls: { up: 1.12, turn: -20 }, lies: { up: 0.07, turn: 12 } },
  },
];
const letGo = (metal: Metal, now: "falls" | "lies"): Thing[] =>
  LET_GO.map(({ thing, x, y, [now]: { up, turn } }) => (lens) => [
    shadowUnder(lens, { x, y, up: now === "falls" ? up : 0 }, [40, 24]),
    upright(lens, metal[thing], { at: { x, y, up }, turn }),
  ]);
/** Where it fell as all jumped up, until Voltkit bends for it. */
const hatOnFloor =
  (hat: RoofThings["hat"]): Thing =>
  (lens) => [
    shadowUnder(lens, { x: 6.42, y: Y + 0.42, up: 0 }, [40, 20]),
    upright(lens, asWorn(hat), {
      ...{ at: { x: 6.42, y: Y + 0.45, up: 0.05 }, turn: 78, layer: 3 },
    }),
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
    lens: FOUR_AND_BOX,
    state: MORNING,
    staged(ready) {
      const { who, ...rest } = asleep(ready);
      return {
        ...rest,
        who: [
          ...who.filter(({ id }) => id !== "pyranda"),
          onGuard({
            ...{ mood: "worried", gaze: "down-left", mouth: "small" },
            arms: both(FRONT.hangs),
          }),
        ],
      };
    },
  },
  {
    shot: 50,
    lens: FOUR_AND_BOX,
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
      things: [QUILT, ...letGo(metal, "falls"), hatOnFloor(hat)],
      box: box(5.78, Y + 0.1),
    }),
  },
  {
    shot: 52,
    lens: facing(6.92, 2.2, { y: Y, horizon: 370 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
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
      things: [QUILT, ...letGo(metal, "lies"), hatOnFloor(hat)],
    }),
  },
  {
    shot: 53,
    lens: facing(6.75, 1.9, { y: Y, horizon: 185 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
      who: [
        {
          ...{ id: "voltkit", facing: "down", tail: TAILS.low },
          ...{ at: { x: 6.95, y: Y, up: 0 }, mood: "gentle", says: "half" },
          arms: [
            arm("armL", FRONT.hangs),
            { ...arm("armR", { upper: 78, fore: 152 }), layer: "over" },
          ],
          before: [hatOn(hat, BACK_ON)],
          act: (s) => tilts(s, 4),
        },
      ],
      things: [QUILT, ...letGo(metal, "lies")],
      box: box(6.3, Y + 0.3),
    }),
  },
  {
    shot: 54,
    lens: facing(7.1, 2.3, { y: Y, horizon: 620 }),
    state: MORNING,
    staged: ({ metal }) => ({
      who: [
        coilemur(BOLT_UPRIGHT, {
          ...{ mood: "surprised", mouth: "open" },
          arms: both(FRONT.startled),
        }),
      ],
      things: [QUILT, ...letGo(metal, "lies")],
    }),
  },
];
