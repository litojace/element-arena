/** Shot 15: from inside its room, over the shelf: Coilemur's back, its long tail
 *  in the middle of the picture, and out in the rain three friends who see what
 *  comes to it. */
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/roof-actors";
import { coilTail } from "../props/coil-tail";
import { CURIOUS, mirrored } from "../props/long-tail";
import type { MetalThing } from "../props/metal-things";
import { DOORWAY, fromInside, type Flying } from "../roof/from-inside";
import { lowBy } from "../roof/views";
import type { RoofShot } from "./shot";

/** We look the other way here, out over the open side of the roof: the door's
 *  threshold is at `SILL`, as wide as from the front. */
const SILL = 0.8,
  X = 0.6,
  EYE = { x: X, y: 2.5, up: 1.28 } as const,
  UNIT = (DOORWAY.x1 - DOORWAY.x0) / 1.1;
const LENS = lowBy(EYE, 1080 / UNIT, SILL, DOORWAY.foot - EYE.up * UNIT);

/** From behind, its tail goes to the right. */
export const SEEN_FROM_BEHIND = mirrored(CURIOUS);
/** Right outside the door: its back is at the picture's left third. */
export const COILEMUR_OUTSIDE = { x: 0.2, y: 0.55, up: 0 } as const;
const friend = (
  id: Actor["id"],
  [x, y]: readonly [number, number],
  look: Partial<Actor>,
): Actor => ({
  ...{ id, facing: "down", at: { x, y, up: 0 } },
  gaze: "left",
  ...look,
});

/** On the shelf before us, in pixels of the frame, a cm, and degrees. */
export type ShelfPlace = Pick<Flying, "x" | "y" | "size" | "turn">;
export const ON_THE_SHELF: Readonly<
  Record<Exclude<MetalThing, "bell">, ShelfPlace>
> = {
  spoon: { x: 380, y: 1478, size: 8, turn: 82 },
  umbrella: { x: 860, y: 1330, size: 8, turn: 14 },
  bucket: { x: 640, y: 1300, size: 8, turn: 0 },
};

export const FROM_THE_SHELF: RoofShot = {
  shot: 15,
  lens: LENS,
  state: { openSide: true },
  staged: ({ metal }) => ({
    who: [
      friend("voltkit", [1.27, -3.3], {
        tail: TAILS.rests,
        ...{ arms: both(FRONT.balances), box: { onHead: true }, layer: -2 },
        mouth: "small",
      }),
      friend("pyranda", [1.68, -3.1], {
        ...{ mood: "worried", arms: both(FRONT.belly), layer: -1 },
        tail: TAILS.low,
      }),
      friend("mossloth", [2.1, -3.2], {
        leaves: true,
        mood: "gentle",
        layer: -3,
      }),
      {
        ...{ id: "coilemur", facing: "up", without: ["tail"] },
        ...{ at: COILEMUR_OUTSIDE, arms: both(FRONT.hangs) },
        before: [coilTail(SEEN_FROM_BEHIND)],
      },
    ],
    before: fromInside(
      (["umbrella", "bucket", "spoon"] as const).map((thing) => ({
        ...ON_THE_SHELF[thing],
        art: metal[thing],
      })),
    ),
  }),
};
