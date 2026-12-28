import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  cutStar,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { CRACKLE, FIZZ, type Twin } from "./umbrella-forms";
import { putAt, umbrellaTwin, type Pose } from "./umbrella-twins";

/**
 * Lightning-strike (the Storm Twins): Fizz and Crackle, the two umbrellas,
 * drift down either side of the fighter and turn a skipping rope of lightning
 * behind it, from one's crook to the other's: up over the head, down to the
 * floor at the heels, and again. Fizz laughs, Crackle keeps count.
 *
 * Seconds: the twins are there by 0.2, the rope is strung by 0.32 over the
 * head, touches the floor at 0.5, 1.0 and 1.5, and goes out there; the twins
 * float up and away, gone by 1.95.
 */
const LENGTH = 2;
const LINE = -4;
/** Drawn a little larger than it shows, to keep to a Rare's room. */
const SIZE = 0.94;
/** One turn of the rope. */
const TURN = 0.5;
const LANDS = 0.5;
const ENDS = 1.5;
/** The crooks on the rope: how far out, how high; the rope's top over them. */
const HAND = { x: 42, y: LINE - 46, up: 39 };
const SPARK = { ink: 0x5b4a12, lit: 0xffffff, shade: 0xffe169 };

/** Where the rope is in its turn: 1 on the floor, -1 over the head. */
const turnAt = (t: number) => Math.cos(((t - LANDS) / TURN) * TAU);

/** A twin's crook: it draws a small circle as it turns the rope. */
const handAt = (o: Twin, t: number): Pt => ({
  x: o.way * (HAND.x + 2 * Math.sin(((t - LANDS) / TURN) * TAU)),
  y: HAND.y + 5 * turnAt(t),
});

function poseAt(o: Twin, t: number): Pose {
  const come = easeOut(span(t, 0, 0.2)),
    away = smoothstep(1.55, 1.98, t),
    down = Math.max(0, turnAt(t)) ** 6 * (t < ENDS ? 1 : 0),
    body = {
      size: 0.74 * mix(0.6, 1, come) * (1 - 0.25 * away),
      // Out from the fighter, further as the rope pulls overhead.
      lean: o.way * mix(0.4, 0.26, (turnAt(t) + 1) / 2) * (1 - 0.7 * away),
      hit: 0.55 * down,
    },
    hand = handAt(o, Math.min(t, ENDS));
  return {
    ...body,
    // Down out of the air, and up into it again.
    at: putAt(o, body, "hook", {
      x: hand.x + o.way * 8 * away,
      y: hand.y - 18 * (1 - come) - 24 * away ** 1.5,
    }),
    mood: o === FIZZ || t > ENDS ? "glad" : "ready",
    light: 0.72,
    shown: smoothstep(0, 0.16, t) * (1 - smoothstep(1.62, 1.94, t)),
  };
}

/** The rope at `t`, from the left hand to the right. */
function ropeAt(t: number, n: number): Pt[] {
  const l = handAt(FIZZ, t),
    r = handAt(CRACKLE, t),
    way = turnAt(t),
    far = way > 0 ? LINE + 8 - HAND.y : HAND.up;
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n,
      // Thrown wide at its shoulders, as a turning rope is.
      belly = (4 * k * (1 - k)) ** 0.6,
      // A sharp zigzag that slides along, never a new one each frame.
      jag =
        (i % 2 ? 1 : -1) *
        (2.4 + 1.8 * Math.sin(t * 9 + i * 1.9)) *
        Math.min(1, belly * 1.4);
    return {
      x: mix(l.x, r.x, k) + jag * 0.5,
      y: mix(l.y, r.y, k) + way * far * belly + jag,
    };
  });
}

/** The rope: gold from Fizz's hand, blue from Crackle's, white where they meet. */
function rope(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 12 : 22,
    // It is strung from both hands to its middle, and goes out the same way.
    strung = smoothstep(0, 1, span(t, 0.16, 0.32)),
    a = strung * (1 - smoothstep(ENDS, ENDS + 0.26, t)),
    half = Math.ceil((n / 2) * strung);
  if (a <= 0) return;
  const now = Math.min(t, ENDS),
    halves = (at: number): [Twin, Pt[]][] => {
      const pts = ropeAt(at, n).map(s.at);
      return [
        [FIZZ, pts.slice(0, half + 1)],
        [CRACKLE, pts.slice(n - half)],
      ];
    };
  // Where it was a moment ago: the sweep of its turn.
  if (t < ENDS)
    for (const [ago, faint] of plain
      ? [[0.04, 0.3]]
      : [
          [0.075, 0.14],
          [0.05, 0.22],
          [0.025, 0.32],
        ])
      if (t - ago > 0.3)
        for (const [o, pts] of halves(t - ago))
          g.lineStyle(3.4 * s.u, o.base, faint * a).strokePoints(pts);
  for (const [wide, tone, alpha] of [
    [5.6, "ink", 0.9],
    [3.4, "base", 1],
  ] as const)
    for (const [o, pts] of halves(now))
      if (pts.length > 1)
        g.lineStyle(wide * s.u, o[tone], alpha * a).strokePoints(pts);
  for (const [, pts] of halves(now))
    if (pts.length > 1) g.lineStyle(1.4 * s.u, 0xffffff, a).strokePoints(pts);
}

/** Each time the rope brushes the floor: light, and small stars hop off. */
function brushes(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  for (const [turn, at] of [LANDS, LANDS + TURN, ENDS].entries()) {
    const last = at === ENDS,
      lit =
        smoothstep(at - 0.09, at, t) *
        (1 - smoothstep(at + 0.05, at + (last ? 0.4 : 0.3), t));
    softPool(
      g,
      s,
      { x: 0, y: LINE + 6, w: 96, flat },
      FIZZ.base,
      0.5 * lit,
      plain ? 3 : 7,
    );
    const n = (last ? 9 : 6) / (plain ? 1.5 : 1);
    for (let i = 0; i < n; i++) {
      const j = turn * 9 + i,
        k = span(t, at, at + mix(0.3, 0.42, hash(j)));
      if (k <= 0 || k >= 1) continue;
      const side = (i + 0.5) / n - 0.5,
        p = s.at({
          x: side * mix(66, 104, k),
          y:
            LINE +
            mix(5, 12, hash(j + 2)) -
            mix(12, 26, hash(j + 4)) * Math.sin(Math.PI * k),
        }),
        o = side < 0 ? FIZZ : CRACKLE;
      cutStar(
        g,
        p.x,
        p.y,
        mix(3.8, 5.8, hash(j + 6)) * s.u,
        i % 3 ? { ink: o.ink, lit: o.lit, shade: o.base } : SPARK,
        Math.min(1, k * 8, (1 - k) * 3),
        k * 4 + i,
      );
    }
  }
}

export const THUNDER_ROPE: DrawnEntrance = {
  length: LENGTH,
  still: 0.72,
  reach: { w: 168, h: 152, feet: 0.71 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      twins = [CRACKLE, FIZZ].map((o) => [o, poseAt(o, t)] as const);
    for (const [o, pose] of twins)
      softPool(
        under,
        s,
        { x: pose.at.x, y: LINE + 5, w: 44, flat },
        o.shade,
        0.45 * pose.shown,
        plain ? 3 : 6,
      );
    brushes(under, s, t, flat, plain);
    rope(under, s, t, plain);
    for (const [o, pose] of twins) umbrellaTwin(under, s, o, pose, plain);
  },
};
