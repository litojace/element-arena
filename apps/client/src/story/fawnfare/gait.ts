// How Fawnfare walks: a fawn's walk, each hoof on its own beat, the hind of a
// side and then the fore of it (left hind, left fore, right hind, right
// fore), each on the ground longer than in the air. A hoof on the ground goes
// back exactly as fast as the body goes on, so none slides.
import type { LegName, LegPose } from "./legs";
import type { Stage } from "./anatomy";

export interface Gait {
  /** How far it goes in one round of the four hooves, art units. */
  stride: number;
  /** The share of a round each hoof is on the ground. */
  duty: number;
  /** How high a hoof is picked up: the fore, the hind. */
  lift: { fore: number; hind: number };
  /** Art units a second, where nobody says how far it has gone. */
  speed: number;
  /** How much later than the left hind each hoof lands, in rounds. */
  beat: Record<LegName, number>;
  /** How unsteady it is: 1 newborn, 0 steady. */
  unsteady: number;
}

const WALK_BEAT = { hindL: 0, foreL: 0.25, hindR: 0.5, foreR: 0.75 };

export const GAITS: Record<Stage, Gait> = {
  newborn: {
    stride: 38,
    duty: 0.64,
    lift: { fore: 7, hind: 5.5 },
    speed: 46,
    beat: WALK_BEAT,
    unsteady: 1,
  },
  tuned: {
    stride: 46,
    duty: 0.6,
    lift: { fore: 8.5, hind: 6.5 },
    speed: 68,
    beat: WALK_BEAT,
    unsteady: 0.1,
  },
};

const TAU = 2 * Math.PI;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** A steady number in −1..1 for a step, so no two newborn steps are the same. */
const own = (step: number) => {
  const v = Math.sin(step * 91.7 + 13.1) * 9431.3;
  return 2 * (v - Math.floor(v)) - 1;
};

/** A hoof at `rounds` of the gait. */
export function hoofAt(gait: Gait, leg: LegName, rounds: number): LegPose {
  const fore = leg.startsWith("fore");
  const r = rounds - gait.beat[leg];
  const step = Math.floor(r);
  const u = r - step;
  const reach = (gait.stride * gait.duty) / 2;
  if (u < gait.duty) {
    const s = u / gait.duty;
    return { f: reach * (1 - 2 * s), h: 0, out: 0, toe: 0 };
  }
  const s = (u - gait.duty) / (1 - gait.duty);
  const lift = fore ? gait.lift.fore : gait.lift.hind;
  const unsteady = gait.unsteady * own(step * 4 + gait.beat[leg] * 4);
  // Up fast behind, then a soft way down in front.
  const up = Math.sin(Math.PI * Math.pow(s, 0.85));
  return {
    f: reach * (2 * smooth(s) - 1),
    h: lift * up * (1 + 0.35 * unsteady),
    out: (0.6 * gait.unsteady + 1.3 * unsteady) * Math.sin(Math.PI * s),
    // The toe hangs as it leaves the ground and lifts to land.
    toe:
      0.75 * Math.sin(Math.PI * Math.min(1, s * 1.35)) -
      0.16 * Math.sin(Math.PI * s * s),
  };
}

/** How the body goes with the hooves at `rounds`. */
export function bodyAt(gait: Gait, rounds: number) {
  const p = TAU * rounds;
  const sway = 0.3 + 0.7 * gait.unsteady;
  return {
    /** Down as weight comes onto a foreleg, twice a round. */
    drop: 0.9 * (1 + Math.cos(2 * p - 0.9)) * 0.5,
    /** Nose up (+) and down. */
    pitch: 0.022 * Math.sin(2 * p + 0.5),
    /** Over the side that carries it: + to the left of the picture's front. */
    roll: 0.042 * sway * Math.sin(p - 0.5),
    side: 1.5 * sway * Math.sin(p - 0.5),
    /** The head nods a little after the body. */
    nod: 0.045 * Math.sin(2 * p - 1.1),
    swing: Math.sin(p - 0.7),
  };
}
