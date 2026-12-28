import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  cutStar,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { innerTip, plugTwin, type Pose } from "./plug-twins";
import { CRACKLE, FIZZ, type Twin } from "./twin-forms";
import type { Mood } from "./twin-face";
import type { DrawnVictory } from "./victory";

/**
 * Twin Spark (the Storm Twins' feat): Fizz the plug and Crackle the outlet
 * swim in from both sides and bump heads at the winner's left shoulder: Fizz
 * is in. One fat spark jumps out and small ones rain down. They pop off to a
 * side each, seeing stars, a slack thread of lightning still between their
 * copper ends, and have a laugh about it.
 *
 * Seconds: plugged in at 0.5, out at 0.72, apart at 1.2; from 2.35 they swim
 * up and away, gone by 2.95.
 */
const LENGTH = 3;
const BUMP = 0.5;
const POP = 0.72;

const SPARK = { ink: 0x5b4a12, lit: 0xffffff, shade: 0xffe169 };

/** Where plug and outlet meet, and where each swims in from and ends up. */
const MEET: Pt = { x: -68, y: -64 };
const FROM = { [-1]: { x: -96, y: -34 }, 1: { x: 96, y: -40 } } as const;
const REST = { [-1]: { x: -92, y: -52 }, 1: { x: 92, y: -60 } } as const;
/** How far each leans to put its head to the other's, and how far the middle
 *  of its bell is from there: Fizz's collar's height, the slots' height. */
const LEAN = 1.32;
const HEAD = { [-1]: 27, 1: 27 } as const;

function placeAt(o: Twin, t: number): Pt {
  const touch: Pt = {
      x: MEET.x + o.way * HEAD[o.way] * Math.sin(LEAN),
      y: MEET.y + HEAD[o.way] * Math.cos(LEAN),
    },
    from = FROM[o.way],
    rest = REST[o.way];
  if (t < BUMP) {
    // Faster and faster, the blue one round behind the winner.
    const k = span(t, 0, BUMP) ** 1.7;
    return {
      x: mix(from.x, touch.x, k),
      y: mix(from.y, touch.y, k) - 9 * Math.sin(Math.PI * k),
    };
  }
  const k = easeOut(span(t, POP, 1.25)),
    away = smoothstep(2.35, 2.95, t),
    calm = smoothstep(1.05, 1.45, t);
  return {
    x: mix(touch.x, rest.x, k) + calm * 3 * Math.sin(t * 2.3 + o.way),
    y:
      mix(touch.y, rest.y, k ** 4) -
      9 * Math.sin(Math.PI * k) +
      calm * 5 * Math.sin(t * 3.4 + o.way * 1.4) -
      28 * away ** 1.6,
  };
}

/** It bows its head to the other, and rocks upright once it is out. */
const leanAt = (o: Twin, t: number) =>
  -o.way *
    LEAN *
    smoothstep(0.12, BUMP - 0.04, t) *
    (1 - easeOut(span(t, POP, 1.1))) +
  o.way *
    0.16 *
    Math.sin((t - POP) * 6) *
    smoothstep(POP, 1.1, t) *
    (1 - smoothstep(1.2, 2.2, t));

/** Fizz can't wait, Crackle has seen it coming; then both see stars. */
const moodAt = (o: Twin, t: number): Mood =>
  t > POP + 0.04 && t < 1.95
    ? "dizzy"
    : t > 1.9 || (o === FIZZ && t > BUMP - 0.05)
      ? "glad"
      : "ready";

const poseAt = (o: Twin, t: number): Pose => ({
  at: placeAt(o, t),
  // It swims off into the distance as it goes.
  size:
    mix(0.4, 1, easeOut(span(t, 0, 0.16))) *
    (1 - 0.4 * smoothstep(2.6, 2.95, t)),
  lean: leanAt(o, t),
  hit: Math.sin(Math.PI * span(t, BUMP - 0.03, BUMP + 0.22)),
  mood: moodAt(o, t),
  plugged:
    smoothstep(BUMP - 0.06, BUMP, t) * (1 - smoothstep(POP, POP + 0.08, t)),
  shown: smoothstep(0, 0.12, t) * (1 - smoothstep(2.6, 2.92, t)),
});
/** The thread between them, sagging behind the winner, alive but steady. */
function thread(g: G, s: Stage, t: number, plain: boolean) {
  const a = smoothstep(POP + 0.06, 1.1, t) * (1 - smoothstep(2.3, 2.6, t));
  if (a <= 0) return;
  const [l, r] = [FIZZ, CRACKLE].map((o) => innerTip(o, poseAt(o, t), t)),
    n = plain ? 10 : 18,
    line = (seed: number, sag: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = i / n,
          free = Math.sin(Math.PI * k),
          // A sharp zigzag that slides along, never a new one each frame.
          jag =
            (i % 2 ? 1 : -1) *
            (3 + 3.4 * Math.sin(t * 5 + i * 1.9 + seed)) *
            Math.min(1, free * 3);
        return s.at({
          x: mix(l.x, r.x, k),
          y: mix(l.y, r.y, k) + sag * free + jag,
        });
      });
  for (const [o, seed, sag] of [
    [CRACKLE, 4, 26],
    [FIZZ, 1, 18],
  ] as const) {
    if (plain && o === CRACKLE) continue;
    const pts = line(seed, sag);
    g.lineStyle(5.4 * s.u, o.ink, 0.85 * a).strokePoints(pts);
    g.lineStyle(3 * s.u, o.base, a).strokePoints(pts);
    g.lineStyle(1.2 * s.u, 0xffffff, a).strokePoints(pts);
  }
}

/** How far the bump's flash has come at `t`, and how strongly it shows. */
function flashAt(t: number) {
  const k = span(t, BUMP - 0.02, BUMP + 0.45);
  return {
    k,
    open: easeOut(Math.min(1, k * 2.4)),
    a: k > 0 && k < 1 ? 1 - smoothstep(0.45, 1, k) : 0,
  };
}
/** One fat star of a spark behind the plug and the outlet. */
function fatSpark(g: G, s: Stage, t: number) {
  const { k, open, a } = flashAt(t),
    p = s.at(MEET);
  cutStar(g, p.x, p.y, 50 * open * (1 - 0.2 * k) * s.u, SPARK, a, 0.2);
  cutStar(g, p.x, p.y, 32 * open * s.u, { ...SPARK, ink: 0xffffff }, a, 0.98);
}
/** Short bolts jumping out round the bump, then a shower of sparks. */
function shower(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const { k, open, a } = flashAt(t);
  if (a > 0) {
    const n = plain ? 6 : 8;
    for (let i = 0; i < n; i++) {
      // Out over and under where they meet, clear of both faces.
      const over = i % 2 ? 1 : -1,
        kin = (i >> 1) % 2 === i % 2 ? FIZZ : CRACKLE,
        fan = (Math.floor(i / 2) + 0.5) / (n / 2) - 0.5,
        b = over * (Math.PI / 2) + fan * 1.5,
        near = 20 + 12 * k,
        far = near + mix(14, 26, hash(i)) * open,
        bend = (hash(i + 5) - 0.5) * 0.5,
        on = (r: number, off: number) =>
          s.at({
            x: MEET.x + Math.cos(b + off) * r,
            // Shorter upward, under the name plate.
            y: MEET.y + Math.sin(b + off) * r * (Math.sin(b) < 0 ? 0.68 : 0.92),
          });
      const bolt = [
        on(near, -0.1),
        on((near + far) / 2, bend * 0.4 + 0.06),
        on((near + far) / 2 - 2, bend * 0.4 - 0.09),
        on(far, bend * 0.4),
        on((near + far) / 2 + 1, bend * 0.4 + 0.16),
        on(near, 0.1),
      ];
      solidShape(g, bolt, kin.base, kin.ink, 1.4 * s.u, a);
    }
  }
  softPool(
    g,
    s,
    { x: MEET.x, y: 2, w: 130, flat },
    FIZZ.base,
    0.7 *
      smoothstep(BUMP - 0.05, BUMP + 0.05, t) *
      (1 - smoothstep(0.7, 1.3, t)),
    plain ? 4 : 8,
  );
  // Little stars thrown up, falling, bouncing once on the floor.
  const n = plain ? 8 : 16;
  for (let i = 0; i < n; i++) {
    const at = BUMP + 0.02 + 0.26 * hash(i),
      q = span(t, at, at + mix(0.9, 1.35, hash(i + 1)));
    if (q <= 0 || q >= 1) continue;
    const down = mix(0.55, 0.68, hash(i + 2)),
      up = mix(16, 44, hash(i + 4)),
      f = q / down,
      // Each on its own spot of the floor, nearer or farther.
      lands = mix(-14, 12, hash(i + 8)),
      y =
        q < down
          ? MEET.y - up * 4 * f * (1 - f) * 0.6 + (lands - MEET.y) * f * f
          : lands - 13 * Math.sin((Math.PI * (q - down)) / (1 - down)),
      p = s.at({
        x:
          MEET.x +
          (((i + 0.5) / n) * 2 - 1) *
            62 *
            (q < down ? f : 1 + (q - down) * 0.5),
        y,
      });
    cutStar(
      g,
      p.x,
      p.y,
      mix(4.4, 7, hash(i + 6)) * s.u,
      i % 2
        ? { ink: FIZZ.ink, lit: FIZZ.lit, shade: FIZZ.base }
        : { ink: CRACKLE.ink, lit: CRACKLE.lit, shade: CRACKLE.base },
      Math.min(1, (1 - q) * 4),
      q * 6 + i,
    );
  }
}

/** How high the stars go round: over the prongs, over the outlet's slots. */
const DIZZY = { [-1]: 37, 1: 42 } as const;
/** Stars going round a dizzy head, on a level ring: `near` the front half. */
function dizzy(g: G, s: Stage, o: Twin, t: number, near: boolean) {
  const a = smoothstep(1.05, 1.25, t) * (1 - smoothstep(1.7, 2, t));
  if (a <= 0) return;
  const p = placeAt(o, t);
  for (let i = 0; i < 3; i++) {
    const b = t * 4.2 * o.way + (i / 3) * TAU;
    if (Math.sin(b) > 0 !== near) continue;
    const q = s.at({
      x: p.x + Math.cos(b) * 25,
      y: p.y - DIZZY[o.way] + Math.sin(b) * 6,
    });
    cutStar(g, q.x, q.y, (5 + Math.sin(b)) * s.u, SPARK, a, b);
  }
}

export const TWIN_SPARK: DrawnVictory = {
  length: LENGTH,
  still: 0.62,
  reach: { w: 286, h: 170, feet: 0.69 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      a = smoothstep(0, 0.2, t) * (1 - smoothstep(2.4, 2.9, t));
    for (const o of [FIZZ, CRACKLE])
      softPool(
        under,
        s,
        { x: placeAt(o, t).x, y: 3, w: 70, flat },
        o.shade,
        0.5 * a,
        plain ? 3 : 7,
      );
    thread(under, s, t, plain);
    fatSpark(under, s, t);
    for (const o of [CRACKLE, FIZZ]) {
      dizzy(under, s, o, t, false);
      plugTwin(under, s, o, poseAt(o, t), t, plain);
      dizzy(under, s, o, t, true);
    }
    shower(under, s, t, flat, plain);
  },
};
