// How Fawnfare goes on its four legs. Slowly it walks, each hoof on its own
// beat, the hind of a side and then the fore of it (left hind, left fore,
// right hind, right fore), each longer on the ground than in the air. Faster
// it trots: its strides grow and the legs close up two and two, a hind with
// the fore across from it. Between the two its walk turns into its trot
// little by little. A hoof on the ground goes back exactly as fast as the
// body goes on, so none slides.
import type { Stage } from "./anatomy";
import type { LegName, LegPose } from "./legs";

export interface Gait {
  /** How far it goes in one round of the four hooves, art units. */
  stride: number;
  /** The share of a round each hoof is on the ground. */
  duty: number;
  /** How high a hoof is picked up: the fore, the hind. */
  lift: { fore: number; hind: number };
  /** How much later than the left hind each hoof lands, in rounds. */
  beat: Record<LegName, number>;
  /** How far the body springs up between two beats (art units). */
  spring: number;
  /** How unsteady it is: 1 newborn, 0 steady. */
  unsteady: number;
}

/** How far it has gone, in rounds of its hooves, and how fast it goes. */
export interface Going {
  rounds: number;
  /** Art units a second. */
  pace: number;
}

const WALK_BEAT = { hindL: 0, foreL: 0.25, hindR: 0.5, foreR: 0.75 };
const TROT_BEAT = { hindL: 0, foreL: 0.5, hindR: 0.5, foreR: 1 };

interface StageGaits {
  /** The pace (art units a second) it walks at, and the one it trots from. */
  walks: number;
  trots: number;
  walk: Gait;
  trot: Gait;
}

const GAITS: Record<Stage, StageGaits> = {
  newborn: {
    walks: 46,
    trots: 170,
    walk: {
      stride: 38,
      duty: 0.64,
      lift: { fore: 7, hind: 5.5 },
      beat: WALK_BEAT,
      spring: 0,
      unsteady: 1,
    },
    trot: {
      stride: 74,
      duty: 0.46,
      lift: { fore: 10, hind: 7.5 },
      beat: TROT_BEAT,
      spring: 3,
      unsteady: 0.8,
    },
  },
  tuned: {
    walks: 68,
    trots: 190,
    walk: {
      stride: 46,
      duty: 0.6,
      lift: { fore: 8.5, hind: 6.5 },
      beat: WALK_BEAT,
      spring: 0,
      unsteady: 0.1,
    },
    trot: {
      stride: 88,
      duty: 0.42,
      lift: { fore: 12, hind: 8.5 },
      beat: TROT_BEAT,
      spring: 4,
      unsteady: 0.1,
    },
  },
};

const TAU = 2 * Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Its gait at a pace. */
export function gaitAt(stage: Stage, pace: number): Gait {
  const { walks, trots, walk, trot } = GAITS[stage];
  const k = Math.max(0, Math.min(1, (pace - walks) / (trots - walks)));
  const between = (of: (g: Gait) => number) => mix(of(walk), of(trot), k);
  const beat = (leg: LegName) => between((g) => g.beat[leg]);
  return {
    stride: between((g) => g.stride),
    duty: between((g) => g.duty),
    lift: {
      fore: between((g) => g.lift.fore),
      hind: between((g) => g.lift.hind),
    },
    beat: {
      hindL: beat("hindL"),
      foreL: beat("foreL"),
      hindR: beat("hindR"),
      foreR: beat("foreR"),
    },
    spring: between((g) => g.spring),
    unsteady: between((g) => g.unsteady),
  };
}

/** It going at its own walking pace for `t` seconds, where nobody moves it. */
export function strolling(stage: Stage, t: number): Going {
  const { walks, walk } = GAITS[stage];
  return { rounds: (t * walks) / walk.stride, pace: walks };
}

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
  const unsteady = gait.unsteady * own(step * 4 + WALK_BEAT[leg] * 4);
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
  // Highest between two beats, when a trot's hooves are off the ground.
  const spring = gait.spring * (0.5 - 0.5 * Math.cos(2 * p - TAU * gait.duty));
  return {
    /** Down as weight comes onto a foreleg, up off a trot's beat. */
    drop: 0.9 * (1 + Math.cos(2 * p - 0.9)) * 0.5 - spring * 0.6,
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
