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
import { ICE, SUN, thunderJelly, type Kin, type Pose } from "./thunder-jelly";
import type { DrawnVictory } from "./victory";

/**
 * Twin Spark (the Storm Twins' feat): the two little thunder-jellies swim in
 * from both sides and bump heads at the winner's left shoulder; one fat
 * spark jumps out and small ones rain down. They bounce off to a side each,
 * dizzy and laughing, a slack thread of lightning still between them.
 *
 * Seconds: the bump at 0.5, apart at 0.95; from 2.35 they swim up and away,
 * gone by 2.95.
 */
const LENGTH = 3;
const BUMP = 0.5;

const SPARK = { ink: 0x5b4a12, lit: 0xffffff, shade: 0xffe169 };

/** Where the bump is, and where each swims in from and ends up. */
const MEET: Pt = { x: -64, y: -66 };
const FROM = { [-1]: { x: -100, y: -34 }, 1: { x: 96, y: -40 } } as const;
const REST = { [-1]: { x: -94, y: -54 }, 1: { x: 94, y: -78 } } as const;
/** A bell's half width: at the bump they touch. */
const BELL = 21;

function placeAt(o: Kin, t: number): Pt {
  const touch: Pt = { x: MEET.x + o.way * (BELL - 2), y: MEET.y },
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
  const k = easeOut(span(t, BUMP + 0.05, 1.1)),
    away = smoothstep(2.35, 2.95, t),
    calm = smoothstep(0.9, 1.3, t);
  return {
    x: mix(touch.x, rest.x, k) + calm * 3 * Math.sin(t * 2.3 + o.way),
    y:
      mix(touch.y, rest.y, k ** 4) -
      9 * Math.sin(Math.PI * k) +
      calm * 5 * Math.sin(t * 3.4 + o.way * 1.4) -
      28 * away ** 1.6,
  };
}

/** How it swims in, is squashed by the bump, and swims off. */
const poseAt = (o: Kin, t: number): Pose => {
  const at = placeAt(o, t),
    before = placeAt(o, t - 0.05);
  return {
    at,
    // It swims off into the distance as it goes.
    size:
      mix(0.4, 1, easeOut(span(t, 0, 0.16))) *
      (1 - 0.4 * smoothstep(2.6, 2.95, t)),
    lean: Math.max(-0.45, Math.min(0.45, (at.x - before.x) * 0.045)),
    hit: Math.sin(Math.PI * span(t, BUMP - 0.03, BUMP + 0.22)),
    laughs: t > BUMP - 0.05,
    shown: smoothstep(0, 0.12, t) * (1 - smoothstep(2.6, 2.92, t)),
  };
};
/** The thread between them, sagging behind the winner, alive but steady. */
function thread(g: G, s: Stage, t: number, plain: boolean) {
  const a = smoothstep(BUMP + 0.12, 0.95, t) * (1 - smoothstep(2.3, 2.6, t));
  if (a <= 0) return;
  const l = placeAt(SUN, t),
    r = placeAt(ICE, t),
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
    [ICE, 4, 26],
    [SUN, 1, 18],
  ] as const) {
    if (plain && o === ICE) continue;
    const pts = line(seed, sag);
    g.lineStyle(5.4 * s.u, o.ink, 0.85 * a).strokePoints(pts);
    g.lineStyle(3 * s.u, o.base, a).strokePoints(pts);
    g.lineStyle(1.2 * s.u, 0xffffff, a).strokePoints(pts);
  }
}

/** The bump: one fat star of a spark, short bolts round it, then a shower. */
function burst(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const k = span(t, BUMP - 0.02, BUMP + 0.45);
  if (k > 0 && k < 1) {
    const p = s.at(MEET),
      open = easeOut(Math.min(1, k * 2.4)),
      a = 1 - smoothstep(0.45, 1, k);
    const n = plain ? 6 : 9;
    for (let i = 0; i < n; i++) {
      const b = (i / n) * TAU + 0.3,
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
      solidShape(
        g,
        bolt,
        i % 2 ? SUN.base : ICE.base,
        i % 2 ? SUN.ink : ICE.ink,
        1.4 * s.u,
        a,
      );
    }
    cutStar(g, p.x, p.y, 34 * open * (1 - 0.3 * k) * s.u, SPARK, a, 0.2);
    cutStar(g, p.x, p.y, 20 * open * s.u, { ...SPARK, ink: 0xffffff }, a, 0.98);
  }
  softPool(
    g,
    s,
    { x: MEET.x, y: 2, w: 130, flat },
    SUN.base,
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
        ? { ink: SUN.ink, lit: SUN.lit, shade: SUN.base }
        : { ink: ICE.ink, lit: ICE.lit, shade: ICE.base },
      Math.min(1, (1 - q) * 4),
      q * 6 + i,
    );
  }
}

/** Stars going round a dizzy head, on a level ring: `near` the front half. */
function dizzy(g: G, s: Stage, o: Kin, t: number, near: boolean) {
  const a = smoothstep(1, 1.2, t) * (1 - smoothstep(1.9, 2.3, t));
  if (a <= 0) return;
  const p = placeAt(o, t);
  for (let i = 0; i < 3; i++) {
    const b = t * 4.2 * o.way + (i / 3) * TAU;
    if (Math.sin(b) > 0 !== near) continue;
    const q = s.at({
      x: p.x + Math.cos(b) * 25,
      y: p.y - 26 + Math.sin(b) * 6,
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
    for (const o of [SUN, ICE])
      softPool(
        under,
        s,
        { x: placeAt(o, t).x, y: 3, w: 70, flat },
        o.shade,
        0.5 * a,
        plain ? 3 : 7,
      );
    thread(under, s, t, plain);
    for (const o of [ICE, SUN]) {
      dizzy(under, s, o, t, false);
      thunderJelly(under, s, o, poseAt(o, t), t, plain);
      dizzy(under, s, o, t, true);
    }
    burst(under, s, t, flat, plain);
  },
};
