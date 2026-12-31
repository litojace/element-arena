import {
  hold,
  hops,
  squash,
  swell,
  swing,
  type PetMotion,
  type Pose,
  type TrickMove,
} from "./motion";

/**
 * Shellkin's moves: a wide shell on four short legs and a head on a neck. It
 * nods, reaches its neck out and rocks its shell. Its head is in front of the
 * shell, so it never sinks into it: to hide, it turns its back, draws head,
 * tail and legs in under the rim, and sets the shell on the ground.
 */
const LEGS = ["footL", "footR", "legBL", "legBR"] as const;

/** Its head out along its neck by `k` (below 0: drawn in a little). */
const reachOut = (P: Pose, k: number, side: boolean) => {
  if (side) {
    P.head.x -= k > 0 ? 4 * k : 2.6 * k;
    P.head.y -= 1.2 * k;
  } else P.head.y -= 2.4 * k;
};
const shutEyes = (P: Pose, k: number) => {
  P.eyes.sy *= 1 - 0.8 * k;
};
const smallLegs = (P: Pose, beat: number, k: number) => {
  // Diagonal legs together, as it walks.
  P.footL.y -= Math.max(0, beat) * 1.8 * k;
  P.legBR.y -= Math.max(0, beat) * 1.4 * k;
  P.footR.y -= Math.max(0, -beat) * 1.8 * k;
  P.legBL.y -= Math.max(0, -beat) * 1.4 * k;
};

const tuck: TrickMove = {
  whole: () => squash(0),
  turn: (q) => (q > 0.03 && q < 0.8 ? "back" : undefined),
  parts(P, q, { view, side, t }) {
    const c = hold(q);
    const behind = view === "back" || view === "back3q";
    if (behind) {
      // The rim comes down to the floor over its feet and tail.
      P.body.y += 5.8 * c;
      for (const leg of LEGS) P[leg].y -= 5 * c;
      P.tail.y -= 9 * c;
      P.body.r += Math.sin(t * 6) * 0.025 * c;
    } else {
      P.body.y += 1 * c;
      reachOut(P, -0.8 * c, side);
    }
    shutEyes(P, c);
  },
};

export const SHELLKIN_MOTION: PetMotion = {
  fidgets: {
    look(P, p) {
      P.head.r += swing(p, 1) * 0.07;
    },
    // Its head drawn in a little, eyes half shut, then right out to see.
    peek(P, p, { side }) {
      const shy = swell(p / 0.5),
        out = swell((p - 0.45) / 0.55);
      reachOut(P, out - shy, side);
      P.eyes.sy *= 1 - 0.55 * shy;
    },
    // A long, slow stretch of the neck.
    stretch(P, p, { side }) {
      const b = swell(p);
      reachOut(P, 1.3 * b, side);
      P.body.sy *= 1 + 0.03 * b;
      shutEyes(P, 0.9 * b);
    },
  },
  tricks: {
    tuck,
    curl: tuck,
    // Its shell rocks from foot to foot, its head up to see you.
    hop: {
      whole: (q) => hops(q, 2, 6),
      parts(P, q, { side }) {
        const on = hold(q, 0.16);
        const s = swing(q, 2, 0.12);
        P.body.r += s * 0.045;
        P.head.r -= s * 0.09;
        reachOut(P, 0.8 * on, side);
      },
    },
    cheer: {
      whole: (q) => {
        const h = Math.sin(q * Math.PI);
        return squash(0.04 * h, h * 10);
      },
      parts(P, q, { side }) {
        const on = hold(q, 0.25);
        reachOut(P, 1.3 * on, side);
        for (const leg of LEGS) P[leg].y -= 1.2 * on;
      },
    },
    dance: {
      whole: (_, t) => squash(0, Math.abs(Math.sin(t * 4)) * 2),
      parts(P, q, { side, t }) {
        const on = hold(q, 0.1);
        const beat = Math.sin(t * 4);
        P.body.r += beat * 0.045 * on;
        P.head.r -= beat * 0.1 * on;
        reachOut(P, (0.4 + Math.abs(beat) * 0.4) * on, side);
        smallLegs(P, beat, on);
      },
    },
    // Hello: eyes shut in a smile, two slow nods.
    love: {
      whole: (q) => squash(-0.02 * hold(q)),
      parts(P, q, { side }) {
        const on = hold(q);
        reachOut(P, 0.4 * on + swing(q, 2) * 0.55, side);
        P.head.r += swing(q, 1) * 0.06;
        shutEyes(P, 0.9 * on);
      },
    },
    giggle: {
      whole: (q, t) => squash(Math.sin(t * 18) * 0.015 * hold(q)),
      parts(P, q, { t, side }) {
        const on = hold(q);
        P.head.r += Math.sin(t * 9) * 0.05 * on;
        P.body.r -= Math.sin(t * 9) * 0.018 * on;
        reachOut(P, 0.4 * on, side);
        shutEyes(P, on);
      },
    },
    sniff: {
      whole: (q) => squash(-0.02 * hold(q)),
      parts(P, q, { side, t }) {
        const on = hold(q, 0.16);
        const sniff = Math.max(0, Math.sin(t * 11)) * on;
        P.head.y += 1.6 * on + sniff * 0.4;
        if (side) {
          P.head.x -= 2.4 * on;
          P.head.r -= 0.08 * on;
        }
        P.eyes.sy *= 1 - 0.3 * on;
        P.eyes.y += 0.8 * on;
      },
    },
    // Its shell rocks off the dust, the head a beat behind.
    shake: {
      whole: () => squash(0),
      parts(P, q, { t }) {
        const k = hold(q, 0.12) * (1 - q);
        P.body.r += Math.sin(t * 22) * 0.05 * k;
        P.head.r -= Math.sin(t * 22 - 0.9) * 0.1 * k;
        shutEyes(P, hold(q));
      },
    },
  },
};
