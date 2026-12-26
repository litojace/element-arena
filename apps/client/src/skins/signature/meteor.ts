import { BATTLE_GROUND_FLAT } from "../../ground";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { clamp01, easeOut, hash, life, mix, span } from "../fx-timing";
import {
  disc,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Meteor (Mythical): "Meteors streak across the sky behind you". The clouds
 * roll apart behind the winner on a night sky. Small meteors cross it; one
 * starts as a dot far off, grows, and comes out of the sky past the
 * winner's shoulder, a rock in its own fire, lighting the clouds as it
 * goes. It breaks up beside them and its pieces cool on the floor.
 *
 * Seconds: the sky opens 0–0.34, the meteor flies 0.26–0.9, its pieces cool
 * to 2.4, the clouds close 2.4–3.
 */
const LENGTH = 3;
const FLIGHT = [0.26, 0.9] as const;

const NIGHT = { high: 0x080b2c, mid: 0x1c1f66, low: 0x6a3a8c };
const CLOUD = { ink: 0x1d1840, shade: 0x4b4585, base: 0x8983c4, lit: 0xd9d4ff };
const GLOW = 0xff9a4a;
const FIRE = {
  smoke: 0x4a2a4a,
  red: 0xd9381e,
  orange: 0xff8a24,
  yellow: 0xffdc6a,
  white: 0xfffbe4,
};
const ROCK = { ink: 0x26110f, base: 0x6b4238, shade: 0x43261f, lit: 0xb98363 };

/** The sky's middle and its half sizes. */
const SKY: Pt = { x: 10, y: -104 };
const RX = 138,
  RY = 66;

/** The meteor's line: far off at the upper right, near at the lower left. */
const FAR: Pt = { x: 112, y: -146 },
  NEAR: Pt = { x: -118, y: -14 };
/** Where it is `k` of the way: it comes at us, so slowly at first. */
const onPath = (k: number): Pt => {
  const p = k ** 1.7;
  return {
    x: mix(FAR.x, NEAR.x, p),
    y: mix(FAR.y, NEAR.y, p) + 5 * Math.sin(p * Math.PI),
  };
};
const sizeAt = (k: number) => mix(2, 21, k ** 2);
const flightAt = (t: number) => span(t, ...FLIGHT);

/** The night through the clouds, plum toward its foot, and its stars. */
function sky(
  g: G,
  s: Stage,
  t: number,
  open: number,
  a: number,
  plain: boolean,
) {
  const rx = RX * mix(0.45, 1, open),
    ry = RY * mix(0.12, 1, open),
    /** The part of the sky's oval below `k` (−1 its top, 1 its foot). */
    below = (k: number) => {
      const from = Math.asin(k);
      return Array.from({ length: 25 }, (_, i) => {
        const turn = mix(from, Math.PI - from, i / 24);
        return s.at({
          x: SKY.x + Math.cos(turn) * rx,
          y: SKY.y + Math.sin(turn) * ry * 0.96,
        });
      });
    },
    steps = plain ? 4 : 9;
  // No edge up there: the night thins into the air above the clouds.
  const soft = plain ? 4 : 10,
    mid = s.at(SKY);
  for (let i = 0; i < soft; i++) {
    const z = mix(1.16, 0.86, i / (soft - 1));
    g.fillStyle(
      mixColour(NIGHT.low, NIGHT.high, Math.min(1, (1.5 * i) / soft)),
      (plain ? 0.42 : 0.24) * a,
    ).fillEllipse(mid.x, mid.y, rx * 2 * z * s.u, ry * 2 * z * s.u, 26);
  }
  for (let i = 0; i < steps; i++) {
    const k = i / steps;
    g.fillStyle(
      k < 0.5
        ? mixColour(NIGHT.high, NIGHT.mid, k * 2 + 0.2)
        : mixColour(NIGHT.mid, NIGHT.low, k * 2 - 1),
      0.5 * a,
    ).fillPoints(below(mix(-0.55, 0.8, k)), true);
  }
  for (let i = 0; i < (plain ? 10 : 24); i++) {
    const turn = hash(i + 5) * TAU,
      r = Math.sqrt(hash(i + 25)) * 0.82,
      p = s.at({
        x: SKY.x + Math.cos(turn) * rx * r,
        y: SKY.y + Math.sin(turn) * ry * r,
      });
    g.fillStyle(0xffffff, a * open * (0.6 + 0.35 * Math.sin(t * 3 + i * 2)));
    disc(g, p.x, p.y, mix(0.8, 1.9, hash(i + 45)) * s.u);
  }
}

/** Small meteors: thin bright strokes, one after another, inside the sky. */
function showers(g: G, s: Stage, t: number, a: number) {
  for (let i = 0; i < 6; i++) {
    const start = [0.2, 0.42, 0.6, 1.15, 1.55, 1.95][i],
      k = span(t, start, start + 0.36);
    if (k <= 0 || k >= 1) continue;
    const from = { x: SKY.x + mix(-30, 104, hash(i + 3)), y: SKY.y - 46 },
      to = { x: from.x - 66, y: from.y + 48 + 14 * hash(i) },
      head = s.at({ x: mix(from.x, to.x, k), y: mix(from.y, to.y, k) }),
      back = Math.max(0, k - 0.45),
      tail = s.at({ x: mix(from.x, to.x, back), y: mix(from.y, to.y, back) }),
      shine = a * Math.min(1, k * 6, (1 - k) * 4),
      w = 1.7 * s.u;
    g.fillStyle(0xffcf8a, 0.8 * shine).fillTriangle(
      head.x - w,
      head.y - w * 0.6,
      head.x + w * 0.6,
      head.y + w,
      tail.x,
      tail.y,
    );
    disc(g.fillStyle(0xffffff, shine), head.x, head.y, 1.8 * s.u);
  }
}

/**
 * The puffs under the sky, `x`, `y` in half sizes of it: two rows heaped
 * along its foot, climbing at the shoulders and getting smaller.
 */
const PUFFS = Array.from({ length: 29 }, (_, i) => {
  const back = i < 13,
    k = back ? i / 12 : (i - 13) / 15,
    turn = mix(0.03, 0.97, k) * Math.PI,
    low = Math.max(0, Math.sin(turn)) ** 0.6,
    out = (back ? 0.96 : 1.13) + 0.07 * (hash(i + 3) - 0.5);
  return {
    x: Math.cos(turn) * out,
    y: Math.min(0.93, Math.sin(turn) * out * 1.08) + (back ? -0.04 : 0.06),
    r: mix(10, back ? 26 : 23, low) * mix(0.78, 1.18, hash(i + 12)),
  };
});
/** Long thin clouds higher up: middle, half length, which way they drift. */
const WISPS = [
  { x: -0.78, y: -0.6, long: 46, way: 1 },
  { x: -0.98, y: -0.2, long: 34, way: -1 },
  { x: 0.92, y: -0.42, long: 44, way: -1 },
  { x: 0.42, y: -1.0, long: 38, way: 1 },
];
function wisps(g: G, s: Stage, t: number, open: number, a: number) {
  for (const w of WISPS)
    for (const [k, up, colour] of [
      [1, 0, CLOUD.shade],
      [0.84, 0.8, CLOUD.base],
      [0.56, 1.8, CLOUD.lit],
    ] as const) {
      const c = s.at({
          x: SKY.x + w.x * RX * mix(0.45, 1, open) + w.way * 5 * t,
          y: SKY.y + w.y * RY * mix(0.12, 1, open) - up,
        }),
        long = w.long * k * mix(0.5, 1, open) * s.u;
      g.fillStyle(colour, 0.85 * a);
      // A drawn-out lens, a shorter one lying on it.
      g.fillEllipse(c.x, c.y, long * 2, 7 * k * s.u, 18);
      g.fillEllipse(
        c.x + w.way * long * 0.22,
        c.y - 2.6 * k * s.u,
        long * 1.05,
        7.5 * k * s.u,
        16,
      );
    }
}
/** The clouds rolled apart, lit from above and by the meteor's fire. */
function clouds(
  g: G,
  s: Stage,
  t: number,
  open: number,
  a: number,
  fire: { at: Pt; heat: number },
  plain: boolean,
) {
  const placed = PUFFS.map((p, i) => {
      const x =
          SKY.x + p.x * RX * mix(0.45, 1, open) + 2 * Math.sin(t * 1.3 + i),
        y = SKY.y + p.y * RY * mix(0.12, 1, open),
        near = Math.hypot(x - fire.at.x, y - fire.at.y);
      return { x, y, r: p.r, warm: fire.heat * clamp01(1.25 - near / 110) };
    }),
    /** Every puff at once, so they run together into one bank. */
    all = (
      k: number,
      up: number,
      cool: number,
      hot: number,
      alpha: number,
      corners: number,
    ) => {
      for (const p of placed) {
        // Only the big heaps catch the light: small ones stay soft.
        if (p.r < 34 * (0.84 - k)) continue;
        const c = s.at({ x: p.x - up * 0.35 * p.r, y: p.y - up * p.r }),
          r = p.r * k * s.u;
        g.fillStyle(mixColour(cool, hot, p.warm), alpha * a);
        g.fillEllipse(c.x, c.y, r * 2.5, r * 2, plain ? corners - 5 : corners);
      }
    };
  all(1.12, 0, CLOUD.ink, 0x3a1430, 1, 18);
  all(1, 0, CLOUD.shade, 0xa8402e, 1, 20);
  all(0.76, 0.24, CLOUD.base, GLOW, 1, 17);
  if (!plain) all(0.56, 0.38, 0xb3ade4, 0xffc07a, 1, 15);
  all(0.34, 0.52, CLOUD.lit, 0xffe9bd, 1, 12);
}

/**
 * The smoke it leaves along its line, one long ragged streak: it drifts up,
 * spreads and thins, the far end first.
 */
function trail(g: G, s: Stage, t: number, plain: boolean) {
  const age = span(t, FLIGHT[1] - 0.12, FLIGHT[1] + 1.1),
    a = Math.min(1, age * 7) * (1 - age);
  if (a <= 0) return;
  const n = plain ? 14 : 26,
    from = mix(0.36, 0.7, age),
    /** One edge of it, `side` of the line, at share `z` of its width. */
    edge = (side: number, z: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const j = i / n,
          k = mix(from, 0.98, j),
          c = onPath(k),
          thin = Math.sin(Math.min(1, j * 1.15) * Math.PI * 0.62),
          roll =
            1 +
            0.24 * Math.sin(j * 17 + side * 1.4 + t * 2) +
            0.14 * Math.sin(j * 39 + side * 2.6 - t * 3),
          r = sizeAt(k) * mix(0.7, 1.2, easeOut(age)) * thin * roll * z;
        // Across its line: down and to the right, up and to the left.
        return s.at({
          x: c.x + side * r * 0.55 + 6 * age,
          y: Math.min(-3, c.y + side * r * 0.83 - 14 * age * (0.4 + j)),
        });
      });
  for (const [z, colour, k] of [
    [1, FIRE.smoke, 0.34],
    [0.78, FIRE.smoke, 0.3],
    [0.56, mixColour(0xd06a3a, 0x9a86a8, clamp01(age * 2.2)), 0.4],
    [0.3, mixColour(0xffa45a, 0xb9a6c4, clamp01(age * 2.2)), 0.4],
  ] as const)
    g.fillStyle(colour, k * a).fillPoints(
      [...edge(-1, z), ...edge(1, z).reverse()],
      true,
    );
}

/** The fire streaming off it: ragged tongues, hottest in the middle. */
function flames(g: G, s: Stage, k: number, t: number, a: number) {
  const tongue = (wide: number, long: number, seed: number) => {
    const n = 12,
      left: Pt[] = [],
      right: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const j = i / n,
        at = Math.max(0, k - j * long * mix(0.35, 0.62, k)),
        p = onPath(at),
        q = onPath(Math.min(1, at + 0.02)),
        l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        nx = -(q.y - p.y) / l,
        ny = (q.x - p.x) / l,
        lick = 1 + 0.26 * Math.sin(j * 17 - t * 34 + seed) * Math.min(1, j * 4),
        w = sizeAt(k) * wide * (1 - j) ** 0.85 * lick;
      left.push(s.at({ x: p.x + nx * w, y: p.y + ny * w }));
      right.push(s.at({ x: p.x - nx * w, y: p.y - ny * w }));
    }
    return [...left, ...right.reverse()];
  };
  g.fillStyle(FIRE.red, 0.32 * a).fillPoints(tongue(1.62, 1.12, 0), true);
  g.fillStyle(FIRE.red, 0.9 * a).fillPoints(tongue(1.3, 1, 1), true);
  g.fillStyle(FIRE.orange, a).fillPoints(tongue(1.06, 0.8, 2.4), true);
  g.fillStyle(FIRE.yellow, a).fillPoints(tongue(0.8, 0.56, 4), true);
  g.fillStyle(FIRE.white, 0.9 * a).fillPoints(tongue(0.5, 0.3, 5), true);
}

/** Corners of a broken stone, its size 1. */
const stone = (seed: number, n = 9): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.4 * hash(i + seed)) / n) * TAU,
      r = mix(0.82, 1.08, hash(i * 3 + seed));
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
const HEAD = stone(4, 11);

/** Its head: a tumbling rock, pitted, white hot where it meets the air. */
function head(g: G, s: Stage, k: number, t: number, a: number) {
  const c = onPath(k),
    r = sizeAt(k),
    turn = t * 5,
    at = (p: Pt, z = 1, dx = 0, dy = 0) =>
      s.at({
        x: c.x + dx * r + r * z * (p.x * Math.cos(turn) - p.y * Math.sin(turn)),
        y: c.y + dy * r + r * z * (p.x * Math.sin(turn) + p.y * Math.cos(turn)),
      }),
    all = (z: number, dx = 0, dy = 0) => HEAD.map((p) => at(p, z, dx, dy)),
    m = s.at(c);
  // Hot air ahead of it, then the stone in it.
  g.fillStyle(FIRE.orange, 0.8 * a).fillPoints(all(1.3, -0.1, 0.06), true);
  g.fillStyle(FIRE.white, a).fillPoints(all(1.14, -0.14, 0.08), true);
  g.fillStyle(ROCK.ink, a).fillPoints(all(1.02), true);
  g.fillStyle(ROCK.shade, a).fillPoints(all(0.93), true);
  g.fillStyle(ROCK.base, a).fillPoints(all(0.78, 0.04, -0.08), true);
  if (r < 6) return;
  // Its near edge glows, and light from above catches its shoulder.
  g.lineStyle(r * 0.16 * s.u, FIRE.yellow, 0.95 * a).strokePoints(
    Array.from({ length: 8 }, (_, i) => {
      const q = mix(0.42, 1.12, i / 7) * Math.PI;
      return {
        x: m.x + Math.cos(q) * r * 0.9 * s.u,
        y: m.y + Math.sin(q) * r * 0.9 * s.u,
      };
    }),
  );
  g.fillStyle(ROCK.lit, 0.9 * a).fillPoints(all(0.36, 0.16, -0.42), true);
  for (const [x, y, z] of [
    [-0.34, -0.12, 0.2],
    [0.34, 0.24, 0.15],
    [-0.02, 0.42, 0.12],
  ]) {
    const p = at({ x, y });
    disc(g.fillStyle(ROCK.ink, 0.85 * a), p.x, p.y, r * z * s.u);
    disc(
      g.fillStyle(FIRE.orange, 0.55 * a),
      p.x + r * z * 0.2 * s.u,
      p.y + r * z * 0.25 * s.u,
      r * z * 0.55 * s.u,
    );
  }
}

/** It breaks up: the stones hop over the floor, glow, go dark and fade. */
function pieces(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const from = FLIGHT[1] - 0.02;
  if (t < from) return;
  const burst = life(t, from, from + 0.05, from + 0.08, from + 0.4),
    c = s.at(NEAR);
  if (burst > 0)
    for (let i = 1; i <= 12; i++)
      disc(
        g.fillStyle(i > 6 ? FIRE.white : FIRE.orange, 0.15 * burst),
        c.x,
        c.y,
        mix(38, 5, i / 12) * mix(0.7, 1.2, span(t, from, from + 0.4)) * s.u,
      );
  const n = plain ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const roll = span(t, from, from + 0.5 + 0.25 * hash(i)),
      out = easeOut(roll),
      turn = mix(-0.5, 1.15, i / (n - 1)) * Math.PI,
      far = mix(16, 48, hash(i + 9)) * out,
      hop = Math.abs(Math.sin(roll * Math.PI * 2)) * 26 * (1 - roll) ** 1.5,
      floor = 6 + Math.sin(turn) * far * flat,
      r = mix(4, 8.2, hash(i + 31)),
      a = life(t, from, from + 0.06, 2.1, 2.5),
      heat = 1 - span(t, 1.15, 1.95),
      x = NEAR.x + Math.cos(turn) * far * 0.9,
      spin = roll * 7 * (i % 2 ? 1 : -1) + i,
      shape = (z: number, dx = 0, dy = 0) =>
        stone(i + 20, 7).map((p) =>
          s.at({
            x:
              x +
              dx * r +
              r * z * (p.x * Math.cos(spin) - p.y * Math.sin(spin)),
            y:
              floor -
              r * 0.7 -
              hop +
              dy * r +
              r * z * 0.86 * (p.x * Math.sin(spin) + p.y * Math.cos(spin)),
          }),
        ),
      foot = s.at({ x, y: floor });
    if (a <= 0) continue;
    g.fillStyle(FIRE.orange, 0.3 * a * heat).fillEllipse(
      foot.x,
      foot.y,
      r * 5 * s.u,
      r * 5 * flat * s.u,
    );
    g.fillStyle(ROCK.ink, 0.4 * a).fillEllipse(
      foot.x,
      foot.y,
      r * 2.2 * s.u,
      r * 0.8 * s.u,
    );
    g.fillStyle(ROCK.ink, a).fillPoints(shape(1.18), true);
    g.fillStyle(mixColour(ROCK.shade, 0xc23a18, heat), a);
    g.fillPoints(shape(0.96), true);
    g.fillStyle(mixColour(ROCK.base, FIRE.orange, heat), a);
    g.fillPoints(shape(0.66, -0.1, -0.16), true);
    g.fillStyle(mixColour(ROCK.lit, FIRE.yellow, heat), 0.9 * a);
    g.fillPoints(shape(0.3, -0.2, -0.36), true);
  }
}

export const METEOR: DrawnVictory = {
  length: LENGTH,
  still: 0.74,
  reach: { w: 376, h: 250, feet: 0.654 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      open = smoothstep(0, 0.34, t) * (1 - 0.3 * smoothstep(2.4, LENGTH, t)),
      stay = smoothstep(0, 0.2, t) * (1 - span(t, 2.4, LENGTH)),
      k = flightAt(t),
      flying = life(
        t,
        FLIGHT[0],
        FLIGHT[0] + 0.08,
        FLIGHT[1],
        FLIGHT[1] + 0.05,
      ),
      at = onPath(k),
      heat = Math.max(k * flying, life(t, 0.88, 0.9, 1, 1.7) * 0.8);
    softPool(under, s, { x: 0, y: 2, w: 320, flat }, NIGHT.mid, 0.5 * stay);
    // Its light runs over the floor below it.
    softPool(
      under,
      s,
      { x: mix(at.x, NEAR.x, k), y: 4, w: mix(90, 130, k), flat },
      GLOW,
      0.75 * heat * stay,
    );
    sky(under, s, t, open, stay, plain);
    if (!plain) showers(under, s, t, stay * open);
    wisps(under, s, t, open, stay);
    clouds(under, s, t, open, stay, { at, heat }, plain);
    trail(under, s, t, plain);
    if (flying > 0) {
      flames(under, s, k, t, flying);
      head(under, s, k, t, flying);
    }
    pieces(under, s, t, flat, plain);
  },
};
