/** The burning nut and the oven's door: shot 37. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { leansBack, bows } from "../cast/leaning";
import { alongBench } from "../clips/lenses";
import { BENCH, onBench, OVEN } from "../kitchen-map";
import { drawBlastScatter } from "../kitchen/blast-scatter";
import { ALL_LIT, type Evening } from "../kitchen/evening";
import { SUCKED_IN } from "../kitchen/fire-burst";
import { flourLies } from "./over-flour";
import type { KitchenShot } from "./shot";

/** Seconds: it goes off; the door starts, and is shut. */
const GOES_OFF = 0.1,
  DOOR = { from: GOES_OFF + SUCKED_IN - 0.06, to: 0.86 } as const;
const BLAST_AT = { x: OVEN.face + 0.75, y: 1.2, up: BENCH.tall + 0.62 };
/** The blast throws Cindrake off the bench, on our side of it, and toward us. */
const BLOWN_OFF = {
  ...{ from: { x: -0.15, y: 2.7, up: 0 }, to: { x: 0.85, y: 2.78, up: 0 } },
  ...{ high: 0.42, takes: 0.62 },
} as const;
/** While the nut flew the box slid on, half in at the oven's mouth, with
 *  Voltkit still at its end. */
const BOX_WAS = OVEN.face + 0.45,
  VOLTKIT_WAS = onBench(BOX_WAS + 0.62, 1.36),
  /** Over the picture's top, in units. */
  GONE = 3.4;
/** Cindrake's spoon: how it is turned in its paw, and its middle there. */
const SPOON_HELD = 62,
  SPOON_WAS = { x: -0.1, y: 2.32, up: 0.62 } as const;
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
/** What stood before the fire, thrown straight up out of the picture: units a
 *  second; the box clear of Voltkit and of the fire, on our side of both, and
 *  slow enough to be told. (Both come down in 39.) */
const THROWN = { box: 4.2, aside: 2.4, voltkit: 7 } as const;
/** The flour's front: first behind Cindrake, and what comes past its feet. */
const SKIRTS = [
  { from: -1.7, to: -0.55, late: 0.06, high: 1, thick: 0.95 },
  { from: 0.7, to: 1.3, late: 0.42, high: 0.2, thick: 0.6 },
] as const;
/** Next to the fire the lamps are nothing. */
const LAMPS_LEFT = 0.38;

const slam: KitchenShot = {
  ...{ shot: 37, seconds: 1.5, still: 0.46 },
  cast: ["cindrake", "voltkit"],
  faces: {
    cindrake: [{ from: 0, mood: "surprised" }],
    voltkit: [{ from: 0, mood: "normal" }],
  },
  shows(t, { blast, box, tumblingBox, skirt, spoon, flour }) {
    const age = t - GOES_OFF,
      hit = Math.max(0, age - 0.06),
      burns = bump(age, 0, 1),
      k = clamp(age / BLOWN_OFF.takes),
      gone = 1 - (1 - k) ** 1.5,
      lands = bump(age, BLOWN_OFF.takes - 0.02, BLOWN_OFF.takes + 0.3),
      at = {
        x: mix(BLOWN_OFF.from.x, BLOWN_OFF.to.x, gone),
        y: mix(BLOWN_OFF.from.y, BLOWN_OFF.to.y, gone),
        up: 0,
      },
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
        ...(hit === 0
          ? [box(9, onBench(BOX_WAS))]
          : THROWN.box * hit < GONE
            ? [
                tumblingBox(
                  {
                    ...onBench(BOX_WAS, BENCH.lane + THROWN.aside * hit),
                    up: 0.45 + THROWN.box * hit,
                  },
                  { roll: -300 * hit, stands: 0, tilt: -120 * hit },
                ),
              ]
            : []),
        ...SKIRTS.flatMap(({ from, to, late, high, thick }) =>
          skirt(mix(from, to, 1 - Math.exp(-3 * (age - late))), age - late, {
            ...{ high, thick },
          }),
        ),
        ...(hit
          ? [
              spoon(
                { ...SPOON_WAS, up: SPOON_WAS.up + 2.4 * hit },
                SPOON_HELD + 700 * hit,
              ),
            ]
          : []),
      ],
      actors: [
        {
          ...{ id: "cindrake", facing: "right", mood: "surprised" },
          ...{ at, mouth: "agape", flame: 0.85 },
          arms: [arm("armL", SIDE.farReaches), arm("armR", SIDE.reaches)],
          // (In its paw until the blast knocks it out.)
          spoon: hit ? undefined : { arm: "armR", turn: SPOON_HELD },
          ...{
            tail: FLUNG,
            legs: OFF_ITS_FEET,
            lifted: 4 * BLOWN_OFF.high * k * (1 - k),
          },
          rim: { from: 25, wide: 26, color: "#ffb347", power: burns },
          act(s) {
            leansBack(s, 17 - 9 * ease(age, BLOWN_OFF.takes, 1.1));
            s.squash(1 + 0.12 * lands, 1 - 0.16 * lands);
            bows(s, -4);
            // Its flame is blown back, away from the fire.
            s.p.flame.rotation -= 0.5 * (1 - ease(age, 0.5, 1));
          },
        },
        ...(THROWN.voltkit * hit < GONE
          ? [
              {
                ...({ id: "voltkit", facing: "up", mood: "normal" } as const),
                ...{ at: VOLTKIT_WAS, floured: 1 },
                ...{ tail: TAILS.stiff, lifted: THROWN.voltkit * hit },
                // (A mitt on the box, until it is thrown.)
                arms: hit ? both(FRONT.up) : both(FRONT.hangs, FRONT.out),
              },
            ]
          : []),
      ],
    };
  },
  over(c, t, { blast }, { lens }) {
    drawBlastScatter(c, lens, { ...BLAST_AT, y: 1.6 }, t - GOES_OFF);
    blast.draw(c, lens, BLAST_AT, t - GOES_OFF);
  },
};
export const SLAM: readonly KitchenShot[] = [slam];
