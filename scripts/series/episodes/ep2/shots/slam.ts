/** The burning nut and the oven's door: shot 37. */
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { ease } from "../../../engine/time";
import { alongBench } from "../clips/lenses";
import { BENCH, OVEN } from "../kitchen-map";
import { ALL_LIT } from "../kitchen/evening";
import type { KitchenShot } from "./shot";

/** Seconds: it goes off; the door starts, and is shut. */
const GOES_OFF = 0.1,
  DOOR = { from: 0.42, to: 0.66 } as const;
const BLAST_AT = { x: OVEN.face + 0.75, y: 1.2, up: BENCH.tall + 0.62 };
/** The blast puts Cindrake off the bench, on our side of it. */
const BLOWN_OFF = { x: 0.3, y: 2.1, up: 0 };
const slam: KitchenShot = {
  ...{ shot: 37, seconds: 1.5, still: 0.56 },
  cast: ["cindrake"],
  faces: { cindrake: [{ from: 0, mood: "surprised" }] },
  shows(t, { blast, spoon, flour }) {
    const age = t - GOES_OFF,
      flies = Math.max(0, age - 0.05);
    return {
      lens: alongBench(
        { x: OVEN.face, y: 1.05, up: BENCH.tall },
        { focal: 7700, on: { x: 700, y: 1180 } },
      ),
      ovenOpen: 1 - ease(t, DOOR.from, DOOR.to) ** 2,
      evening: { ...ALL_LIT, fire: 1 - ease(t, 0.35, DOOR.to) },
      covers: { floor: [flour.floor], bench: [flour.bench] },
      things: [
        {
          ...{ at: BLAST_AT, shadow: [0, 0] },
          ...{ surfaces: () => [], lights: [blast.light(BLAST_AT, age)] },
        },
        spoon(
          { x: BLOWN_OFF.x, y: BLOWN_OFF.y - 0.3, up: 0.8 + 2.2 * flies },
          700 * flies,
        ),
      ],
      actors: [
        {
          ...{ id: "cindrake", facing: "up", mood: "surprised", flame: 0.7 },
          at: BLOWN_OFF,
          arms: both(FRONT.up, FRONT.out),
          tail: TAILS.stiff,
          act: (s) => s.squash(1.04, 0.94),
        },
      ],
    };
  },
  over(c, t, { blast }, { lens }) {
    blast.draw(c, lens, BLAST_AT, t - GOES_OFF);
  },
};
export const SLAM: readonly KitchenShot[] = [slam];
