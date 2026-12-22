import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { startCharge, stopCharge } from "../fx-bits/charges";
import { SAND, dust, rocks } from "../fx-bits/earth";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type Follow, type G, type Shot } from "../fx-kits";
import { clamp01, pop } from "../skins/fx-timing";
import { SQ, floorRing, footShade, onRing, type Pt } from "./solids";

/**
 * Wombolder · Landslide: "A long, unstoppable charge that erupts on impact."
 * Wombolder shoves a wave of earth ahead, boulders tumbling in it, that grows
 * the further it runs and leaves a furrow between raised banks. Where it hits,
 * the wave breaks as a sea wave does: a crest of earth rolls out over the
 * whole blast, lower and lower, and the boulders bowl out of it and come to
 * rest.
 */
const INK = 0x2b1d12;
const SOIL = 0x6e4c30;
const DEEP = 0x432c1b;
const CLAY = 0xa87a4c;
const STONE = 0xa79a88;
/** Earth spread thin and dried. */
const DRY = 0xc2aa8a;

const FEET = WORLD_ART.fighterFeet;
/** Half the lane as the warning shows it, and half the furrow. */
const LANE = 30;
const FURROW = 21;
/** Seconds the furrow lies open, and the wave takes to settle unbroken. */
const HEALS = 1.3;
const SETTLES = 0.35;
/** Seconds the break lasts. */
const BREAKS = 1.25;

/** A heap of earth, its crest thrown forward by `curl`, lit from the left. */
function heap(
  g: G,
  foot: Pt,
  w: number,
  h: number,
  curl: number,
  seed: number,
  alpha = 1,
) {
  if (h < 1.5 || alpha <= 0) return;
  const n = 10,
    line = (high: number, wide: number, from = 0, to = 1) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = from + ((to - from) * i) / n,
          up = Math.sin(k * Math.PI) ** 0.6,
          lump = 1 + 0.07 * (hash(seed + Math.round(k * 10)) - 0.5) * up;
        return {
          x: foot.x + (k - 0.5) * w * wide + curl * up * up,
          y: foot.y - h * high * up * lump,
        };
      }),
    belly = (drop: number, wide = 1) =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 6) * Math.PI;
        return {
          x: foot.x + (Math.cos(a) * w * wide) / 2,
          y: foot.y + Math.sin(a) * w * 0.12 + drop,
        };
      });
  g.fillStyle(INK, alpha).fillPoints(
    [...line(1 + 2.4 / h, 1 + 4 / w), ...belly(1.8, 1 + 4 / w)],
    true,
  );
  g.fillStyle(SOIL, alpha).fillPoints([...line(1, 1), ...belly(0)], true);
  g.fillStyle(DEEP, 0.55 * alpha).fillPoints(
    [...line(0.94, 0.96, 0.55, 1), ...belly(0, 0.94).slice(0, 4)],
    true,
  );
  g.fillStyle(CLAY, alpha).fillPoints(
    [...line(0.93, 0.92, 0.1, 0.58), ...line(0.55, 0.86, 0.12, 0.5).reverse()],
    true,
  );
}

/** A boulder, turned by `turn` as it rolls; the light stays where it is. */
function boulder(g: G, p: Pt, r: number, turn: number, alpha = 1) {
  if (r < 1 || alpha <= 0) return;
  const round = (size: number, x: number, y: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const far = size * (0.86 + 0.24 * hash(i * 3 + Math.round(r * 7)));
      return {
        x: x + Math.cos(turn + (i * TAU) / 8) * far,
        y: y + Math.sin(turn + (i * TAU) / 8) * far,
      };
    });
  g.fillStyle(INK, alpha).fillPoints(round(r + 2, p.x, p.y), true);
  g.fillStyle(mixColour(STONE, INK, 0.45), alpha).fillPoints(
    round(r, p.x, p.y),
    true,
  );
  g.fillStyle(STONE, alpha).fillPoints(
    round(r * 0.78, p.x - r * 0.14, p.y - r * 0.16),
    true,
  );
  g.fillStyle(mixColour(STONE, 0xffffff, 0.45), alpha).fillPoints(
    round(r * 0.36, p.x - r * 0.3, p.y - r * 0.36),
    true,
  );
  // A crack that turns with it.
  const c = Math.cos(turn),
    s = Math.sin(turn);
  g.lineStyle(1.3, INK, 0.6 * alpha).strokePoints(
    [
      [-0.1, -0.7],
      [0.12, -0.15],
      [-0.12, 0.2],
      [0.2, 0.7],
    ].map(([u, v]) => ({
      x: p.x + (u * c - v * s) * r,
      y: p.y + (u * s + v * c) * r,
    })),
  );
}

export function landslideWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _aimX: number,
  _aimY: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    floor = fx.floorSolid,
    // `d` along the lane and `o` across it.
    at = (d: number, o = 0): Pt => ({
      x: x + cos * d - sin * o,
      y: y + sin * d + cos * o * SQ,
    }),
    end = at(a.range),
    pale = mixColour(SAND, 0xffffff, 0.35),
    shown = Math.min(1, k * 8);
  fx.essential(() => {
    floor
      .fillStyle(SOIL, (0.16 + 0.2 * k) * shown)
      .fillPoints(
        [at(0, -LANE), at(a.range, -LANE), at(a.range, LANE), at(0, LANE)],
        true,
      );
    for (const [w, c, alpha] of [
      [5, INK, 0.5],
      [2.4, pale, 0.65 + 0.35 * k],
    ]) {
      for (const side of [-LANE, LANE]) {
        const p = at(0, side),
          q = at(a.range, side);
        floor.lineStyle(w, c, alpha * shown).lineBetween(p.x, p.y, q.x, q.y);
      }
      // Where it ends: a ring that tightens as the charge gathers.
      floorRing(floor, end, 26 + (1 - k) * 22, w, c, alpha * shown);
    }
  });
  // Arrows running down the lane: the way it will go.
  for (let i = 0; i < 5; i++) {
    const t = ((fx.reduced ? 0 : now / 900) + i / 5) % 1,
      d = (0.08 + 0.9 * t) * a.range;
    floor
      .lineStyle(5, pale, 0.75 * k * Math.sin(t * Math.PI) ** 0.5)
      .strokePoints([at(d - 14, -14), at(d, 0), at(d - 14, 14)]);
  }
  if (fx.reduced) return;
  // Wombolder scrapes a foot: earth heaps up ahead, clods fly out behind.
  wave(
    fx,
    { x: x + cos * 6, y: y + FEET + sin * 6 },
    angle,
    0.3 * k,
    now,
    smoothstep(0, 0.7, k),
  );
  fx.trail(`lk${Math.round(x)}`, 0.07, () => {
    const out = { angle: angle + Math.PI, spread: 0.6 };
    rocks(fx, x - cos * 14, y - sin * 14, 1, [60, 160], [90, 220], {
      ...out,
      size: [2, 4],
    });
    dust(fx, x - cos * 14, y - sin * 14, 1, [40, 110], {
      ...out,
      size: [8, 13],
    });
  });
  if (Math.floor(now / 60) % 2 === 0) fx.shake(60, 0.001 * k);
  fx.glow(x, y, 30 + k * 16, color, 0.15 * k, true);
}

/**
 * The wave Wombolder shoves, round the front of whoever runs at `at`:
 * `grown` 0 to 1 of its size, `up` 1 rearing to 0 sunk back.
 */
function wave(
  fx: Fx,
  at: Pt,
  angle: number,
  grown: number,
  now: number,
  up: number,
) {
  if (grown <= 0.02 || up <= 0.02) return;
  const cos = Math.cos(angle),
    n = fx.lavish ? 7 : 5,
    size = 0.45 + 0.55 * grown,
    things: { y: number; draw: (g: G) => void }[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1,
      a = angle + t * 1.35,
      foot = onRing(at.x, at.y, 24 + 22 * size, a),
      // It churns: each heap swells and sinks out of step with the next.
      swell = 1 + 0.16 * Math.sin(now / 55 + i * 2.1),
      h = 46 * size * (1 - 0.45 * t * t) * swell * up;
    things.push({
      y: foot.y,
      draw: (g) => heap(g, foot, 60 * size, h, cos * 14 * size, i * 5),
    });
  }
  const stones = fx.lavish ? 5 : 3;
  for (let i = 0; i < stones; i++) {
    // Up the back of the wave, over its crest and under again, never as far
    // back as Wombolder's face.
    const run = (now / 420 + i / stones) % 1,
      t = hash(i * 7 + 2) * 1.4 - 0.7,
      over = Math.sin(run * Math.PI),
      foot = onRing(at.x, at.y, 38 + 22 * run * size, angle + t),
      r = (6 + 5 * hash(i * 3)) * size * (0.4 + 0.6 * over) * up;
    things.push({
      y: foot.y + 4,
      draw: (g) =>
        boulder(
          g,
          { x: foot.x, y: foot.y - over * 44 * size * up },
          r,
          (now / 130 + i) * (cos < 0 ? -1 : 1),
          Math.min(1, over * 3),
        ),
    });
  }
  things.sort((p, q) => p.y - q.y);
  footShade(fx, at.x + cos * 26, at.y + 2, 84 * size, 0.8 * up);
  for (const { y, draw } of things) draw(fx.stand(y));
}

/** The furrow behind it: torn earth, a bank thrown up along each side. */
function furrow(
  fx: Fx,
  from: Pt,
  angle: number,
  long: number,
  alpha: number,
  settled: number,
) {
  if (long < 8 || alpha <= 0.01) return;
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    step = 18,
    n = Math.max(1, Math.round(long / step)),
    at = (i: number, o: number, up = 0): Pt => {
      const d = (i / n) * long;
      return {
        x: from.x + cos * d - sin * o,
        y: from.y + sin * d + cos * o * SQ - up,
      };
    },
    spots = Array.from({ length: n + 1 }, (_, i) => i),
    // Narrow where it dug in, ragged all along.
    half = (i: number, s: number) =>
      FURROW * Math.min(1, 0.2 + i * 0.27, 0.25 + (n - i) * 0.25) +
      4 * hash(i * 3 + s),
    floor = fx.floorSolid;
  for (const [k, c] of [
    [1, DEEP],
    [0.62, INK],
  ])
    fx.ground
      .fillStyle(c, 0.9 * alpha)
      .fillPoints(
        [
          ...spots.map((i) => at(i, half(i, 0) * k)),
          ...spots.map((i) => at(i, -half(i, 1) * k)).reverse(),
        ],
        true,
      );
  // The banks, the far one first.
  for (const side of cos * SQ > 0 ? [-1, 1] : [1, -1]) {
    const high = (i: number) =>
        (5 + 8 * hash(i * 5 + side)) *
        Math.min(1, i / 2, (n - i) / 2 + 0.3) *
        (1 - 0.45 * settled),
      foot = (i: number, o: number) => at(i, side * (half(i, side) + o));
    const ridge = (lift: number, o: number) =>
      spots.map((i) => {
        const p = foot(i, 5 + o);
        return { x: p.x, y: p.y - high(i) * lift };
      });
    const near = spots.map((i) => foot(i, -1)).reverse(),
      far = spots.map((i) => foot(i, 11)).reverse();
    floor.fillStyle(INK, alpha);
    for (const rim of [near, far])
      floor.fillPoints([...ridge(1 + 0.22, 0), ...rim], true);
    floor.fillStyle(SOIL, alpha);
    for (const rim of [near, far])
      floor.fillPoints([...ridge(1, 0), ...rim], true);
    floor
      .fillStyle(CLAY, alpha)
      .fillPoints([...ridge(1, 0), ...ridge(0.35, -1).reverse()], true);
  }
}

/** The cast: the charge, for as long as it runs. */
export function landslideRuns(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  follow?: Follow,
) {
  const fx = fxFor(scene),
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    charge = startCharge(scene, a, x, y, angle),
    runs = a.range / Math.max(1, a.speed || 1300),
    lasts = runs + HEALS,
    back = { angle: angle + Math.PI, spread: 0.9 };
  fx.ultimate(color, 800);
  fx.shake(240, 0.006);
  rocks(fx, x, y, 12, [100, 280], [160, 420], { ...back, size: [2.5, 6] });
  dust(fx, x, y, 5, [90, 230], { ...back, size: [11, 19] });
  let head = 0,
    ended: number | undefined;
  shot(lasts * 1000, (k) => {
    const t = k * lasts;
    if (ended === undefined) {
      // As far as Wombolder is drawn, so the wave never leaves it.
      const p = follow?.(),
        ran = p ? (p.x - x) * cos + (p.y - y) * sin : (t / runs) * a.range;
      head = Math.max(head, Math.min(charge.stop, ran));
      if (charge.hit || t >= runs || head >= charge.stop) ended = t;
    }
    const since = ended === undefined ? 0 : t - ended,
      at = { x: x + cos * head, y: y + sin * head + FEET };
    furrow(
      fx,
      { x, y: y + FEET - 3 },
      angle,
      head + 14,
      1 - smoothstep(HEALS * 0.55, HEALS, since),
      smoothstep(0, 0.5, since),
    );
    // Broken on someone, it goes on as `landslideBreaks`.
    wave(
      fx,
      at,
      angle,
      0.5 + 0.5 * smoothstep(0, 0.6, head / a.range),
      fx.reduced ? 0 : t * 1000,
      charge.hit ? 0 : 1 - smoothstep(0, SETTLES, since),
    );
    if (since > 0 || fx.reduced) return;
    fx.trail(`ls${charge.born}`, 0.03, () => {
      for (const side of [-1, 1])
        rocks(
          fx,
          at.x - sin * side * 26,
          at.y - FEET + cos * side * 20,
          1,
          [60, 170],
          [130, 300],
          { angle: angle + side * 1.9, spread: 0.5, size: [2, 4.5] },
        );
      dust(fx, at.x, at.y - FEET, 1, [20, 60], { size: [10, 16] });
    });
  });
}

/** The hit: the wave breaks over the server's whole blast. */
export function landslideBreaks(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const way = stopCharge(scene, a, x, y),
    fx = fxFor(scene),
    r = a.explosion ?? 130,
    at = { x, y },
    // It keeps going the way it came: higher and further ahead.
    ahead = (angle: number) =>
      way === undefined ? 0.5 : 0.5 + 0.5 * Math.cos(angle - way);
  fx.decal({ kind: "crack", x, y, r: r * 0.9, color: INK, life: 4 });
  fx.shake(300, 0.009);
  rocks(fx, x, y, fx.lavish ? 20 : 10, [r * 0.8, r * 2.6], [220, 520], {
    size: [2.5, 5.5],
  });
  // Dust from under the crest, never over whoever stands in the middle.
  for (let i = 0; i < (fx.lavish ? 12 : 6); i++) {
    const angle = (i / (fx.lavish ? 12 : 6)) * TAU,
      p = onRing(x, y, r * 0.62, angle);
    dust(fx, p.x, p.y, 1, [r * 0.7, r * 1.3], {
      angle,
      spread: 0.3,
      size: [11, 18],
    });
  }
  const crest = fx.lavish ? 16 : 12,
    bowled = fx.lavish ? 11 : 6,
    heaps = Array.from({ length: crest }, (_, i) => ({
      a: ((i + 0.5 * hash(i * 3)) / crest) * TAU,
      // As wide at every level: a wider one would lie past the edge.
      w: ((r * TAU) / 16) * (1.5 + 0.3 * hash(i * 7)),
      seed: i * 11,
    })),
    stones = Array.from({ length: bowled }, (_, i) => {
      const round = ((i + 0.6 * hash(i * 5)) / bowled) * TAU,
        // They go on ahead and to the sides: none lies where Wombolder stands.
        angle = way === undefined ? round : way + (round - Math.PI) * 0.72;
      return {
        a: angle,
        far: r * (0.4 + 0.3 * hash(i * 9) + 0.2 * ahead(angle)),
        r: 6 + 6 * hash(i * 13),
        high: 34 + 46 * hash(i * 17),
      };
    });
  const lasts = fx.reduced ? 0.6 : BREAKS;
  shot(lasts * 1000, (k) => {
    const t = k * lasts,
      rolled = fx.reduced ? 1 : ease(clamp01(t / 0.42)),
      left = 1 - smoothstep(0.55, 1, k),
      spread = r * (0.2 + 0.74 * rolled);
    // The floor it buries: dark and torn at its rim, and dry and pale in the
    // middle, where it is spread thin, so Wombolder stands out on it.
    for (const [size, c, alpha] of [
      [1, DEEP, 0.75],
      [0.88, SOIL, 0.8],
      [0.76, mixColour(SOIL, DRY, 0.5), 0.85],
      [0.64, DRY, 0.85],
    ])
      fx.ground.fillStyle(c, alpha * left).fillPoints(
        Array.from({ length: 36 }, (_, i) =>
          onRing(
            x,
            y,
            spread * size * (0.93 + 0.1 * hash(i * 3 + size)),
            (i / 36) * TAU,
          ),
        ),
        true,
      );
    fx.essential(() => {
      const edge = 1 - smoothstep(0.35, 0.65, t);
      floorRing(fx.floorSolid, at, r, 7, INK, 0.55 * edge);
      floorRing(fx.floorSolid, at, r, 3.4, SAND, edge);
    });
    const things: { y: number; draw: (g: G) => void }[] = [];
    for (const h of heaps) {
      // Seen end on at the sides: narrow there, so none lies past the edge.
      const broad = 0.45 + 0.55 * Math.abs(Math.sin(h.a)),
        foot = onRing(x, y, spread * (0.85 + 0.15 * broad), h.a),
        // Rears as it starts, breaks lower as it widens, then sinks.
        high =
          (15 + 30 * (1 - rolled) * (0.7 + 0.6 * ahead(h.a))) *
          pop(clamp01(t / 0.08 + (fx.reduced ? 1 : 0))) *
          left;
      things.push({
        y: foot.y,
        draw: (g) =>
          heap(
            g,
            foot,
            h.w * broad * (0.35 + 0.65 * (spread / r)),
            high,
            Math.cos(h.a) * (4 + 14 * (1 - rolled)),
            h.seed,
            Math.min(1, left * 2),
          ),
      });
    }
    for (const s of stones) {
      // Bowls out of the crest, bounces twice and lies still.
      const go = fx.reduced ? 1 : clamp01(t / 0.62),
        out = s.far * (1 - (1 - go) ** 2),
        hop =
          go < 0.55
            ? Math.sin((go / 0.55) * Math.PI) * s.high
            : go < 0.85
              ? Math.sin(((go - 0.55) / 0.3) * Math.PI) * s.high * 0.25
              : 0,
        foot = onRing(x, y, 14 + out, s.a),
        turn = (out / s.r) * (Math.cos(s.a) < 0 ? -1 : 1) + s.a;
      things.push({
        y: foot.y,
        draw: (g) => {
          footShade(
            fx,
            foot.x,
            foot.y,
            s.r * 1.8,
            (0.7 * left) / (1 + hop / 30),
          );
          boulder(
            g,
            { x: foot.x, y: foot.y - s.r * 0.7 - hop },
            s.r,
            turn,
            Math.min(1, left * 1.6),
          );
        },
      });
    }
    things.sort((p, q) => p.y - q.y);
    for (const { y: foot, draw } of things) draw(fx.stand(foot));
  });
}
