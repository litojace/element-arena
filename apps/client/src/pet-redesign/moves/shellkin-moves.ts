import {
  along,
  clamp,
  hold,
  hops,
  landed,
  squash,
  swell,
  swing,
  type Moment,
  type PetMotion,
  type Pose,
  type TrickMove,
} from "./motion";

/**
 * Shellkin's moves: a wide shell on four short legs and a head on a neck. It
 * nods, reaches its neck out and rocks its shell; to hide, it draws its head
 * into the opening under its shell's rim (shellkin-opening.ts).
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

/** How long it is in its shell and out again (s). */
const TUCK_SECONDS = 2.9;
/** How far in its head is, by the seconds: a start, in, a rest, half out for a look, out. */
const IN = [
  [0.16, 0],
  [0.66, 1],
  [1.66, 1],
  [1.96, 0.42],
  [2.26, 0.42],
  [2.76, 0],
] as const;
/** Its two eyes in the dark: open, a blink, open, shut as it comes out. */
const PEEP = [
  [0.92, 0],
  [1.06, 1],
  [1.2, 1],
  [1.27, 0.08],
  [1.34, 1],
  [1.5, 1],
  [1.62, 0],
] as const;
const seconds = (points: readonly (readonly [number, number])[]) =>
  points.map(([at, v]) => [at / TUCK_SECONDS, v] as const);
const [IN_AT, PEEP_AT] = [seconds(IN), seconds(PEEP)];

/** How dark its head is, `c` of the way in: little at first, all of it at the end. */
const darkAt = (c: number) => clamp((c - 0.3) / 0.7, 0, 1) ** 1.4;
/** Its head all the way in: where its joint's point goes and how small it is, by `m`'s view. */
const inside = (m: Moment) => {
  const neck = m.at("head"),
    hole = m.at("hollow");
  if (!neck || !hole) return null;
  // From the side, right behind the shell's edge; else back into the opening.
  if (m.side) return { x: 42, y: 3, size: 0.64 };
  // The head's middle is over its joint: it comes to the opening's.
  const size = m.view === "front" ? 0.6 : 0.54;
  return {
    x: (1 - size) * (hole[0] - neck[0]),
    y: (1 - size) * (hole[1] - neck[1]),
    size,
  };
};
/** Where its hat waits while its head is in, from its place on the head: leaned on the shell. */
const HAT_WAITS = {
  front: { x: 0, y: 0.6, r: 0 },
  front3q: { x: 0.6, y: 0.8, r: -0.08 },
  side: { x: 23, y: 0.5, r: -0.2 },
} as const;
/** A hat on the head's joint, kept its size and out of the shell as the head goes in. */
function hatStays(P: Pose, m: Moment, c: number) {
  const neck = m.at("head"),
    hat = m.at("hat");
  if (!neck || !hat || m.view === "back" || m.view === "back3q") return;
  const wait = HAT_WAITS[m.view],
    k = P.head.sx;
  const own = (axis: 0 | 1, by: number, moved: number) =>
    (hat[axis] + by * c - neck[axis] - moved) / k - (hat[axis] - neck[axis]);
  P.hat.x = own(0, wait.x, P.head.x);
  P.hat.y = own(1, wait.y, P.head.y);
  P.hat.sx = P.hat.sy = 1 / k;
  P.hat.r = wait.r * c;
}

/**
 * Into its shell, in the view it is in: a start, its head drawn straight back
 * into the opening under the rim while its legs fold in and the shell comes
 * down to the floor; two eyes blink in the dark; half out for a look about;
 * out. From behind, legs and tail in and the shell down.
 */
const tuck: TrickMove = {
  whole: () => squash(0),
  parts(P, q, m) {
    const c = along(q, IN_AT);
    const s = q * TUCK_SECONDS;
    const behind = m.view === "back" || m.view === "back3q";
    P.body.y += 5.8 * c;
    for (const leg of LEGS) P[leg].y -= (m.side ? 7 : 5) * c;
    P.tail.y -= (behind ? 9 : 4) * c;
    if (!behind) P.tail.x -= 6 * c;
    // Down, it wobbles a little on the floor and comes to rest.
    const settling = swell((s - 0.55) / 0.7);
    P.body.r += Math.sin((s - 0.6) * 15) * 0.022 * settling;
    if (behind) return;
    // A start: its eyes wide, its head up a touch.
    const start = swell(s / 0.3);
    P.eyes.sy *= 1 + 0.16 * start;
    P.head.y -= 1.2 * start;
    const to = inside(m);
    if (!to) return;
    // Straight back: smaller and darker by as much, all of it alike. It is
    // smaller than the opening before it is half dark.
    const back = m.side ? c ** 1.7 : c;
    P.head.r *= 1 - c;
    P.head.x += to.x * back;
    P.head.y += to.y * back;
    P.head.sx = P.head.sy = 1 - (1 - to.size) * back;
    // Half out, it looks one way, then the other.
    P.eyes.x +=
      1.8 *
      Math.sin(((s - 1.88) / 0.46) * Math.PI * 2) *
      swell((s - 1.82) / 0.58);
    P.hollow.shown = clamp(c / 0.2, 0, 1);
    if (m.side) {
      P.hollow.sx = Math.min(1, c * 3);
      // All the way in, its neck is folded up inside with it.
      P.neck.shown = 1 - clamp((c - 0.4) / 0.3, 0, 1);
    }
    P.shade.shown = darkAt(c);
    const peep = along(q, PEEP_AT);
    P.peep.shown = clamp(
      Math.min(s - PEEP[0][0], PEEP.at(-1)![0] - s) / 0.12,
      0,
      1,
    );
    P.peep.sy = Math.max(0.1, peep);
    hatStays(P, m, c);
  },
};

export const SHELLKIN_MOTION: PetMotion = {
  seconds: { tuck: TUCK_SECONDS, curl: TUCK_SECONDS },
  fidgets: {
    look(P, p) {
      P.head.r += swing(p, 1) * 0.07;
    },
    // Its head drawn in a little, then right out to see.
    peek(P, p, { side }) {
      const shy = swell(p / 0.5),
        out = swell((p - 0.45) / 0.55);
      reachOut(P, out - shy, side);
      P.eyes.y += 0.8 * shy;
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
        shutEyes(P, landed(q));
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
        P.eyes.y += 1.4 * on;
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
