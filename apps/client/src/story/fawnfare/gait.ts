// How Fawnfare goes on its four legs. Slowly it walks, each hoof on its own
// beat, the hind of a side and then the fore of it (left hind, left fore,
// right hind, right fore), each longer on the ground than in the air. Faster
// it trots: its strides grow and the legs close up two and two, a hind with
// the fore across from it. Between the two its walk turns into its trot
// little by little. Faster still it bounds: both hind hooves push it off, it
// flies with its legs gathered, lands on its forelegs and brings the hind
// ones in under them (https://campus.murraystate.edu/faculty/tderting/mammalogy2001/Tracks/Mammalgaits.html).
// A hoof on the ground goes back exactly as fast as the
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
  /** How much of it is a bound: its body flies once a round, not twice. */
  bound: number;
}

/** How far it has gone, in rounds of its hooves, and how fast it goes. */
export interface Going {
  rounds: number;
  /** Art units a second. */
  pace: number;
}

const WALK_BEAT = { hindL: 0, foreL: 0.25, hindR: 0.5, foreR: 0.75 };
// The fore pair lands, then the hind pair; then it is in the air.
const BOUND_BEAT = { foreL: 0.88, foreR: 0.96, hindL: 0.2, hindR: 0.28 };
const TROT_BEAT = { hindL: 0, foreL: 0.5, hindR: 0.5, foreR: 1 };

interface StageGaits {
  /** The pace (art units a second) it walks at, and the ones it trots and
   *  bounds from. */
  walks: number;
  trots: number;
  bounds: number;
  walk: Gait;
  trot: Gait;
  bound: Gait;
}

const GAITS: Record<Stage, StageGaits> = {
  newborn: {
    walks: 46,
    trots: 170,
    bounds: 430,
    walk: {
      stride: 38,
      duty: 0.64,
      lift: { fore: 7, hind: 5.5 },
      beat: WALK_BEAT,
      spring: 0,
      unsteady: 1,
      bound: 0,
    },
    trot: {
      stride: 68,
      duty: 0.42,
      lift: { fore: 10, hind: 7.5 },
      beat: TROT_BEAT,
      spring: 2.4,
      unsteady: 0.8,
      bound: 0,
    },
    bound: {
      stride: 190,
      duty: 0.17,
      lift: { fore: 13, hind: 10 },
      beat: BOUND_BEAT,
      spring: 11,
      unsteady: 0.4,
      bound: 1,
    },
  },
  tuned: {
    walks: 68,
    trots: 190,
    bounds: 450,
    walk: {
      stride: 46,
      duty: 0.6,
      lift: { fore: 8.5, hind: 6.5 },
      beat: WALK_BEAT,
      spring: 0,
      unsteady: 0.1,
      bound: 0,
    },
    trot: {
      stride: 78,
      duty: 0.37,
      lift: { fore: 12, hind: 8.5 },
      beat: TROT_BEAT,
      spring: 3,
      unsteady: 0.1,
      bound: 0,
    },
    bound: {
      stride: 205,
      duty: 0.17,
      lift: { fore: 15, hind: 11 },
      beat: BOUND_BEAT,
      spring: 13,
      unsteady: 0.05,
      bound: 1,
    },
  },
};

const TAU = 2 * Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Its gait at a pace. */
export function gaitAt(stage: Stage, pace: number): Gait {
  const { walks, trots, bounds, walk, trot, bound } = GAITS[stage];
  const share = (from: number, to: number) =>
    Math.max(0, Math.min(1, (pace - from) / (to - from)));
  const fast = pace > trots;
  const k = fast ? share(trots, bounds) : share(walks, trots);
  const between = (of: (g: Gait) => number) =>
    fast ? mix(of(trot), of(bound), k) : mix(of(walk), of(trot), k);
  const beat = (leg: LegName) => between((g) => g.beat[leg]);
  const stride = between((g) => g.stride);
  // How far the ground takes a planted hoof. Mixing this, not its share of
  // the round, keeps a leg in reach halfway from a trot to a bound.
  const planted = between((g) => g.stride * g.duty);
  return {
    stride,
    duty: planted / stride,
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
    bound: between((g) => g.bound),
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

/** A bound's one flight, in rounds: from its last push to its landing. */
const FLIGHT = { middle: 0.665, half: 0.24 };

/** How the body goes with the hooves at `rounds`. */
export function bodyAt(gait: Gait, rounds: number) {
  const p = TAU * rounds;
  const sway = 0.3 + 0.7 * gait.unsteady;
  // Highest between two beats, when a trot's hooves are off the ground.
  const twice = 0.5 - 0.5 * Math.cos(2 * p - TAU * gait.duty);
  const off =
    Math.abs(rounds - Math.floor(rounds) - FLIGHT.middle) / FLIGHT.half;
  const flies = off < 1 ? Math.cos((Math.PI / 2) * off) ** 2 : 0;
  const { bound } = gait;
  // Its flights are at other moments in the two: between them it stays low.
  const settled = Math.max(0, 1 - 5 * bound * (1 - bound));
  const spring = gait.spring * settled * mix(twice, flies, bound);
  return {
    /** Down as weight comes onto a foreleg, up off a trot's beat. */
    drop: 0.9 * (1 + Math.cos(2 * p - 0.9)) * 0.5 - spring * mix(0.6, 1, bound),
    /** Nose up (+) and down. */
    pitch: mix(
      0.022 * Math.sin(2 * p + 0.5),
      // Its nose up as the hind legs push, down to its forelegs.
      0.13 * Math.cos(p - TAU * (FLIGHT.middle - 0.18)),
      bound,
    ),
    /** Over the side that carries it: + to the left of the picture's front. */
    roll: 0.042 * sway * Math.sin(p - 0.5),
    side: 1.5 * sway * Math.sin(p - 0.5),
    /** The head nods a little after the body. */
    nod: 0.045 * Math.sin(2 * p - 1.1),
    swing: Math.sin(p - 0.7),
  };
}
