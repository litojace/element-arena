/** The burning nut and the oven's door: shot 37. */
import { arm, SIDE } from "../../../engine/arm-poses";
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";
import type { TailPose } from "../../../engine/tail-chain";
import { bump, ease } from "../../../engine/time";
import { leansBack, bows } from "../cast/leaning";
import { alongBench } from "../clips/lenses";
import { BENCH, OVEN } from "../kitchen-map";
import { ALL_LIT, type Evening } from "../kitchen/evening";
import { flourLies } from "./over-flour";
import type { KitchenShot } from "./shot";

/** Seconds: it goes off; the door starts, and is shut. */
const GOES_OFF = 0.1,
  DOOR = { from: 0.42, to: 0.66 } as const;
const BLAST_AT = { x: OVEN.face + 0.75, y: 1.2, up: BENCH.tall + 0.62 };
/** The blast throws Cindrake off the bench, on our side of it. */
const BLOWN_OFF = { x: 0.3, y: 2.75, up: 0 };
/** Its tail swings down and under it, toward the fire, as the paws do. */
const FLUNG: TailPose = { bends: [-52, -66, -40, 14, 64] };
/** Only its heel still drags: the other leg is up before it. */
const OFF_ITS_FEET: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -3, y: -8.4 } },
    ...{ foot: { x: -1, y: ANKLE_FLAT }, toes: 1, sole: 0.35 },
    ...{ near: true, down: true },
  },
  {
    ...{ leg: "legR", hip: { x: 5, y: -8.6 }, foot: { x: 14, y: -9 } },
    ...{ toes: 1, sole: 0.7 },
  },
];
/** Next to the fire the lamps are nothing. */
const LAMPS_LEFT = 0.38;

const slam: KitchenShot = {
  ...{ shot: 37, seconds: 1.5, still: 0.46 },
  cast: ["cindrake"],
  faces: { cindrake: [{ from: 0, mood: "surprised" }] },
  shows(t, { blast, spoon, flour }) {
    const age = t - GOES_OFF,
      flies = Math.max(0, age - 0.05),
      burns = bump(age, 0, 1),
      evening: Evening = {
        ...{ ...ALL_LIT, fire: 1 - ease(t, 0.35, DOOR.to) },
        lamps: ALL_LIT.lamps.map((v) => v * (1 - (1 - LAMPS_LEFT) * burns)),
      };
    return {
      lens: alongBench(
        { x: OVEN.face, y: 1.25, up: BENCH.tall },
        { focal: 6900, on: { x: 735, y: 1000 }, aside: 2.4 },
      ),
      ovenOpen: 1 - ease(t, DOOR.from, DOOR.to) ** 2,
      ...{ evening, covers: flourLies(flour), dusted: 0.9 },
      things: [
        {
          ...{ at: BLAST_AT, shadow: [0, 0] },
          ...{ surfaces: () => [], lights: [blast.light(BLAST_AT, age)] },
        },
        spoon(
          { x: BLOWN_OFF.x, y: BLOWN_OFF.y - 0.5, up: 0.9 + 2.2 * flies },
          700 * flies,
        ),
      ],
      actors: [
        {
          ...{ id: "cindrake", facing: "right", mood: "surprised" },
          ...{ at: BLOWN_OFF, mouth: "agape", flame: 0.85 },
          arms: [arm("armL", SIDE.farReaches), arm("armR", SIDE.reaches)],
          ...{ tail: FLUNG, legs: OFF_ITS_FEET, lifted: 0.15 },
          rim: { from: 25, wide: 26, color: "#ffb347", power: burns },
          act(s) {
            leansBack(s, 17);
            bows(s, -4);
            // Its flame is blown back, away from the fire.
            s.p.flame.rotation -= 0.5;
          },
        },
      ],
    };
  },
  over(c, t, { blast }, { lens }) {
    blast.draw(c, lens, BLAST_AT, t - GOES_OFF);
  },
};
export const SLAM: readonly KitchenShot[] = [slam];
