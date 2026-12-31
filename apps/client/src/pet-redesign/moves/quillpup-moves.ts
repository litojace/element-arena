import {
  along,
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
 * Quillpup's moves: a big head on a small body, with arms too short to reach
 * its own cheeks. So it tells with its head, ears and quills; an arm swings
 * out to the side, beside its cheek and never over it. Its shield is a real
 * ball, closed over its face (quillpup-ball.ts).
 */

/** Both arms out to the sides by `r`. */
const armsOut = (P: Pose, r: number) => {
  P.armL.r += r;
  P.armR.r -= r;
};
/** Ears up and apart by `r` (below 0: laid back flat). */
const earsUp = (P: Pose, r: number) => {
  P.earL.r += r;
  P.earR.r -= r;
};
const flare = (P: Pose, by: number) => {
  P.quills.sx *= 1 + by;
  P.quills.sy *= 1 + by;
};
const shutEyes = (P: Pose, k: number) => {
  P.eyes.sy *= 1 - 0.8 * k;
};

/** How long it curls up, rocks and opens again (s), and how far it is, by the seconds. */
const CURL_SECONDS = 2.6;
const CURLED = (
  [
    [0.1, 0],
    [0.6, 1],
    [2, 1],
    [2.5, 0],
  ] as const
).map(([at, v]) => [at / CURL_SECONDS, v] as const);

/**
 * A spiky ball, in the view it is in, the way a hedgehog does it: chin and
 * paws tucked in, the quills of its crown drawn down over its eyes and those
 * of its back round its belly, its nose left out to breathe; a slow rock;
 * open again.
 */
const curl: TrickMove = {
  whole: (q, t) =>
    squash(
      -0.03 * hold(q),
      0,
      Math.sin(t * 5) * 0.06 * swell(along(q, CURLED) / 2) * hold(q, 0.3),
    ),
  parts(P, q, { view }) {
    const c = along(q, CURLED);
    const behind = view === "back" || view === "back3q";
    // The coat settles to the ground; feet and paws are drawn up under it.
    P.head.y += (behind ? 4.4 : 4) * c;
    if (behind) flare(P, 0.04 * c);
    for (const foot of ["footL", "footR"] as const)
      P[foot].y -= (behind ? 7 : 4) * c;
    P.armL.y -= 1 * c;
    P.armR.y -= 1 * c;
    armsOut(P, -0.2 * c);
    earsUp(P, -0.2 * c);
    if (behind) return;
    // Its eyes are shut before the quills are over them.
    shutEyes(P, Math.min(1, c * 2.4));
    P.head.sy *= 1 - 0.05 * c;
    // Those of its crown spread from a tuft at its top. No wider than the
    // root of how far down they are, or they would stick out of the ball.
    const down = 0.03 + 0.97 * c;
    P.coatTop.shown = P.coatLow.shown = c > 0 ? 1 : 0;
    P.coatTop.sy = down;
    P.coatTop.sx = Math.sqrt(down);
    P.coatTop.y += 7 * (1 - c);
    // Those of its belly start behind its cheeks and come down to the ground.
    P.coatLow.sy = 0.6 + 0.4 * c;
    P.coatLow.sx = 0.72 + 0.28 * c;
  },
};

/** An arm out: past its body, under and beside its cheek. */
const OUT: Reach = [-0.25, 1.5];
const mirrored = ([least, most]: Reach): Reach => [-most, -least];
/** In profile an arm swings under the chin, no further. */
const SWING: Reach = [-0.55, 0.5];

export const QUILLPUP_MOTION: PetMotion = {
  seconds: { curl: CURL_SECONDS, tuck: CURL_SECONDS },
  reach: {
    front: { armL: OUT, armR: mirrored(OUT) },
    front3q: { armL: [-0.2, 1.1], armR: [-1.2, 0.2] },
    side: { armL: SWING, armR: SWING },
    back3q: { armL: [-0.25, 1.2], armR: [-1.2, 0.25] },
    back: { armL: OUT, armR: mirrored(OUT) },
  },
  fidgets: {
    // Head to one side, then the other, an ear cocked.
    look(P, p) {
      const s = swing(p, 1);
      P.head.r += s * 0.09;
      P.earL.r += s * 0.12;
      P.earR.r += s * 0.12;
    },
    // Nose down, a slow snuffle left and right.
    nose(P, p, { side }) {
      const b = hold(p);
      P.head.y += 1.2 * b;
      P.head.r += swing(p, 2) * 0.05;
      if (side) P.head.x -= 1 * b;
      P.eyes.y += 1.4 * b;
    },
    // Its quills stand up, ripple once and lie down.
    ruffle(P, p) {
      const b = swell(p);
      flare(P, 0.07 * b);
      P.quills.r += swing(p, 3) * 0.05;
      earsUp(P, 0.12 * b);
    },
    // Up tall, arms out, eyes shut.
    stretch(P, p) {
      const b = swell(p);
      P.body.sy *= 1 + 0.05 * b;
      P.body.sx *= 1 - 0.03 * b;
      P.head.y -= 1.2 * b;
      armsOut(P, 1 * b);
      earsUp(P, -0.15 * b);
      shutEyes(P, 0.9 * b);
    },
  },
  tricks: {
    // Hello: one arm waves out to the side, its head leaning the other way.
    hop: {
      whole: (q) => hops(q, 2, 7),
      parts(P, q, { side, t }) {
        const on = hold(q, 0.16);
        P.armR.r -= (1.15 + Math.sin(t * 15) * 0.32) * on;
        P.armL.r += (side ? 0.3 : 0.35) * on;
        P.head.r -= 0.07 * on;
        earsUp(P, 0.18 * on);
        shutEyes(P, landed(q));
      },
    },
    cheer: {
      whole: (q) => {
        const h = Math.sin(q * Math.PI);
        return squash(0.05 * h, h * 15);
      },
      parts(P, q) {
        const on = hold(q, 0.25);
        armsOut(P, 1.4 * on);
        earsUp(P, 0.25 * on);
        flare(P, 0.06 * on);
        P.head.y -= 1 * on;
        shutEyes(P, landed(q));
      },
    },
    // Side to side: the arm on the side it leans to swings out.
    dance: {
      whole: (_, t) =>
        squash(0, Math.abs(Math.sin(t * 5)) * 4, Math.sin(t * 5) * 0.09),
      parts(P, q, { t }) {
        const on = hold(q, 0.1);
        const beat = Math.sin(t * 5);
        P.armL.r += (0.6 - beat * 0.6) * on;
        P.armR.r -= (0.6 + beat * 0.6) * on;
        P.head.r -= beat * 0.08 * on;
        P.earL.r += beat * 0.15 * on;
        P.earR.r += beat * 0.15 * on;
        P.footL.y -= Math.max(0, beat) * 1.6 * on;
        P.footR.y -= Math.max(0, -beat) * 1.6 * on;
      },
    },
    // Eyes shut, rocking its head, paws to its belly.
    love: {
      whole: (q) => hops(q, 3, 3),
      parts(P, q) {
        const on = hold(q);
        P.head.r += swing(q, 1.5) * 0.09;
        armsOut(P, -0.22 * on);
        earsUp(P, -0.12 * on);
        shutEyes(P, 0.9 * on);
      },
    },
    giggle: {
      whole: (q, t) => squash(Math.sin(t * 20) * 0.02 * hold(q)),
      parts(P, q, { t }) {
        const on = hold(q);
        P.head.r += Math.sin(t * 10) * 0.05 * on;
        P.head.y -= 0.8 * on;
        P.quills.r += Math.sin(t * 20 - 0.8) * 0.02 * on;
        armsOut(P, (0.25 + Math.sin(t * 20) * 0.08) * on);
        shutEyes(P, on);
      },
    },
    sniff: {
      whole: (q) => squash(-0.025 * hold(q)),
      parts(P, q, { side, t }) {
        const on = hold(q, 0.16);
        const sniff = Math.max(0, Math.sin(t * 13)) * on;
        P.head.y += 1.2 * on + sniff * 0.45;
        if (side) {
          P.head.x -= 1.2 * on;
          P.head.r -= 0.07 * on;
        }
        P.eyes.y += 1.5 * on;
        earsUp(P, 0.1 * sniff);
      },
    },
    curl,
    // (It has no shell to tuck into: the same ball.)
    tuck: curl,
    // A shake from nose to tail, each part a little behind the last.
    shake: {
      whole: (q) => squash(-0.02 * hold(q)),
      parts(P, q, { t }) {
        const k = hold(q, 0.12) * (1 - q);
        const at = (late: number) => Math.sin(t * 25 - late) * k;
        P.head.r += at(0) * 0.09;
        P.earL.r += at(0.6) * 0.3;
        P.earR.r += at(0.6) * 0.3;
        P.quills.r += at(0.9) * 0.09;
        P.body.r += at(1.4) * 0.05;
        P.tail.r += at(2) * 0.3;
        flare(P, 0.06 * k);
        shutEyes(P, hold(q));
      },
    },
  },
};
