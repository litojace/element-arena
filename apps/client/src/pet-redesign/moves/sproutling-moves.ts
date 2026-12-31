import {
  hold,
  hops,
  landed,
  squash,
  swell,
  swing,
  type PetMotion,
  type Pose,
  type Reach,
  type TrickMove,
} from "./motion";

/**
 * Sproutling's moves: a round flier whose body is its face. Its big leaves
 * are its voice (they bounce, droop, shake off the dew) and its small leaf
 * arms are wings: they open away from its face, in profile backwards.
 */

/** Its wings open by `r`: out to the sides, in profile both back and up. */
const wings = (P: Pose, r: number, side: boolean) => {
  P.armL.r += side ? -r : r;
  P.armR.r -= r;
};
const shutEyes = (P: Pose, k: number) => {
  P.eyes.sy *= 1 - 0.78 * k;
};
/** Its leaves up (above 0) or drooping. */
const leaves = (P: Pose, by: number) => {
  P.top.sy *= 1 + by;
  P.top.sx *= 1 - by * 0.5;
};

/** Down small under its own leaves. */
const duck: TrickMove = {
  whole: (q) => squash(-0.08 * hold(q)),
  parts(P, q, { side }) {
    const on = hold(q);
    leaves(P, -0.14 * on);
    wings(P, -0.12 * on, side);
    shutEyes(P, on);
  },
};

const WING_L: Reach = [-0.2, 2];
const WING_R: Reach = [-2, 0.2];
/** In profile both wings go back; a touch forward and no more. */
const BACK: Reach = [-1.9, 0.12];

export const SPROUTLING_MOTION: PetMotion = {
  moves: {
    tap: ["hop", "shake", "giggle"],
    show: ["hop", "shake", "love", "cheer"],
  },
  reach: {
    front: { armL: WING_L, armR: WING_R },
    front3q: { armL: WING_L, armR: [-1.7, 0.12] },
    side: { armL: BACK, armR: BACK },
    back3q: { armL: [-0.12, 1.7], armR: WING_R },
    back: { armL: WING_L, armR: WING_R },
  },
  fly(P, beat, pace, k, { t, side }) {
    wings(P, (0.5 + 0.2 * pace + beat * (0.38 + 0.12 * pace)) * k, side);
    P.top.r += Math.sin(t * (6 + 6 * pace)) * (0.05 + 0.03 * pace) * k;
  },
  fidgets: {
    look(P, p) {
      const s = swing(p, 1);
      P.body.r += s * 0.06;
      P.top.r -= s * 0.1;
    },
    // Its leaves swish.
    wag(P, p) {
      P.top.r += swing(p, 3) * 0.16;
      P.body.r -= swing(p, 3) * 0.025;
    },
    stretch(P, p, { side }) {
      const b = swell(p);
      P.body.sy *= 1 + 0.05 * b;
      P.body.sx *= 1 - 0.03 * b;
      leaves(P, 0.1 * b);
      wings(P, 1.3 * b, side);
      shutEyes(P, 0.9 * b);
    },
    // A burst of wingbeats lifts it a little.
    flutter(P, p, { t, side }) {
      const b = hold(p);
      wings(P, (0.7 + Math.sin(t * 22) * 0.45) * b, side);
      P.body.y -= 3 * b;
      P.top.r += Math.sin(t * 11) * 0.06 * b;
    },
  },
  tricks: {
    // Two bounces, its leaves flapping down as it rises, one wing waving.
    hop: {
      whole: (q) => hops(q, 2, 11),
      parts(P, q, { t, side }) {
        const on = hold(q, 0.16);
        const up = Math.abs(Math.sin(q * Math.PI * 2));
        leaves(P, (0.5 - up) * 0.18 * on);
        P.armR.r -= (1.2 + Math.sin(t * 15) * 0.35) * on;
        P.armL.r += (side ? -0.5 : 0.5) * on;
        P.body.r -= 0.04 * on;
        shutEyes(P, landed(q));
      },
    },
    cheer: {
      whole: (q) => {
        const h = Math.sin(q * Math.PI);
        return squash(0.06 * h, h * 17);
      },
      parts(P, q, { side }) {
        const on = hold(q, 0.25);
        wings(P, 1.75 * on, side);
        leaves(P, 0.12 * on);
        shutEyes(P, landed(q));
      },
    },
    dance: {
      whole: (_, t) =>
        squash(0, Math.abs(Math.sin(t * 5)) * 5, Math.sin(t * 5) * 0.11),
      parts(P, q, { t, side }) {
        const on = hold(q, 0.1);
        const beat = Math.sin(t * 5);
        wings(P, 0.8 * on, side);
        P.armL.r += beat * 0.4 * on;
        P.armR.r += beat * 0.4 * on;
        P.top.r -= Math.sin(t * 5 - 0.7) * 0.16 * on;
        P.footL.y -= Math.max(0, beat) * 1.6 * on;
        P.footR.y -= Math.max(0, -beat) * 1.6 * on;
      },
    },
    love: {
      whole: (q) => hops(q, 3, 4),
      parts(P, q, { side }) {
        const on = hold(q);
        P.body.r += swing(q, 1.5) * 0.07;
        P.top.r -= swing(q, 1.5) * 0.12;
        wings(P, -0.15 * on, side);
        shutEyes(P, on);
      },
    },
    giggle: {
      whole: (q, t) => squash(Math.sin(t * 20) * 0.025 * hold(q)),
      parts(P, q, { t, side }) {
        const on = hold(q);
        P.body.r += Math.sin(t * 10) * 0.035 * on;
        P.top.r += Math.sin(t * 20 - 0.9) * 0.06 * on;
        wings(P, (0.3 + Math.sin(t * 20) * 0.12) * on, side);
        shutEyes(P, on);
      },
    },
    // A close look at the ground, its leaves tipping after it.
    sniff: {
      whole: (q) => squash(-0.03 * hold(q)),
      parts(P, q, { side, t }) {
        const on = hold(q, 0.16);
        P.body.r += (side ? -0.09 : Math.sin(t * 3) * 0.04) * on;
        P.top.r += (side ? -0.1 : 0) * on;
        leaves(P, -0.08 * on);
        P.eyes.y += 1.6 * on;
      },
    },
    // It shakes the dew off its leaves: they whip, the body follows.
    shake: {
      whole: (q) => squash(-0.03 * hold(q)),
      parts(P, q, { t, side }) {
        const k = hold(q, 0.12) * (1 - q);
        P.top.r += Math.sin(t * 25) * 0.24 * k;
        P.body.r += Math.sin(t * 25 - 1) * 0.045 * k;
        wings(P, (0.4 + Math.sin(t * 25 - 1.6) * 0.25) * k, side);
        shutEyes(P, hold(q));
      },
    },
    curl: duck,
    tuck: duck,
  },
};
