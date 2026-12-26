import { CRACKED } from "../floor-marks/looks/stone";
import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { chargeRun, startCharge, stopCharge } from "../fx-bits/charges";
import { SAND, dust, rocks } from "../fx-bits/earth";
import { RUN_LATE } from "../fx-bits/run";
import { SOIL_TONES, heap } from "../fx-bits/soil";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type Follow, type G, type Shot } from "../fx-kits";
import { clamp01, pop } from "../skins/fx-timing";
import { standHidingNoOne } from "./fighter-spots";
import { SQ, floorRing, footShade, onRing, type Pt } from "./solids";
import { comesIn } from "./still-fade";

/**
 * Wombolder · Landslide: "A long, unstoppable charge that erupts on impact."
 * Wombolder shoves a wave of earth ahead, boulders tumbling in it, that grows
 * the further it runs and leaves a furrow between raised banks. Where it hits,
 * the wave breaks as a sea wave does: a crest of earth rolls out over the
 * whole blast, lower and lower, and the boulders bowl out of it and come to
 * rest.
 */
const { ink: INK, stone: SOIL, shade: DEEP, pale: CLAY } = SOIL_TONES;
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
/** Seconds its warning takes to go. */
const UNMARKS = 0.2;
/** Seconds the wave takes to sink from the blow, once it has broken on someone. */
const BROKEN = 0.1;
/** How far the break reaches, unless the move says. */
const BLAST = 130;
/** Seconds the break lasts. */
const BREAKS = 1.25;

/** How far the crest has rolled `t` seconds after it broke, 0 to 1. */
const rolledBy = (fx: Fx, t: number) =>
  fx.reduced ? 1 : ease(clamp01(t / 0.42));
/** Reduce motion: it doesn't roll, so it comes with a fade instead. */
const shownAt = (fx: Fx, t: number) => (fx.reduced ? comesIn(t) : 1);
/** How far out that is, over a blast of `r`. */
const crestAt = (r: number, rolled: number) => r * (0.2 + 0.74 * rolled);

/** The width of a heap, `up` 0 to 1 of its height: as it rises out of the
 * ground or sinks into it, it is narrow too, and nothing at the last. */
const narrowed = (up: number) => clamp01(up * 1.8);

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

/** Spots on the lane from `from`: `d` along it and `o` across it. */
const laneFrom =
  (from: Pt, angle: number) =>
  (d: number, o = 0): Pt => ({
    x: from.x + Math.cos(angle) * d - Math.sin(angle) * o,
    y: from.y + Math.sin(angle) * d + Math.cos(angle) * o * SQ,
  });
const PALE = mixColour(SAND, 0xffffff, 0.35);

/** The lane it will run, `k` 0 to 1 of the way to going, and where it ends. */
function laneMark(
  fx: Fx,
  from: Pt,
  angle: number,
  range: number,
  k: number,
  shown: number,
) {
  const floor = fx.floorSolid,
    at = laneFrom(from, angle),
    end = at(range);
  fx.essential(() => {
    floor
      .fillStyle(SOIL, (0.16 + 0.2 * k) * shown)
      .fillPoints(
        [at(0, -LANE), at(range, -LANE), at(range, LANE), at(0, LANE)],
        true,
      );
    for (const [w, c, alpha] of [
      [5, INK, 0.5],
      [2.4, PALE, 0.65 + 0.35 * k],
    ]) {
      for (const side of [-LANE, LANE]) {
        const p = at(0, side),
          q = at(range, side);
        floor.lineStyle(w, c, alpha * shown).lineBetween(p.x, p.y, q.x, q.y);
      }
      // Where it ends: a ring that tightens as the charge gathers.
      floorRing(floor, end, 26 + (1 - k) * 22, w, c, alpha * shown);
    }
  });
}

/** Arrows running down the lane: the way it will go. */
function laneArrows(
  fx: Fx,
  from: Pt,
  angle: number,
  range: number,
  shown: number,
) {
  const at = laneFrom(from, angle);
  for (let i = 0; i < 5; i++) {
    const t = ((fx.reduced ? 0 : fx.time / 900) + i / 5) % 1,
      d = (0.08 + 0.9 * t) * range;
    fx.floorSolid
      .lineStyle(5, PALE, 0.75 * shown * Math.sin(t * Math.PI) ** 0.5)
      .strokePoints([at(d - 14, -14), at(d, 0), at(d - 14, 14)]);
  }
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
    shown = Math.min(1, k * 8);
  laneMark(fx, { x, y }, angle, a.range, k, shown);
  laneArrows(fx, { x, y }, angle, a.range, k);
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
    const out = { angle: angle + Math.PI, spread: 0.6 },
      heel = { x: x - cos * 14, y: y + FEET - sin * 14 };
    rocks(fx, heel.x, heel.y, 1, [60, 160], [90, 220], {
      ...out,
      size: [2, 4],
    });
    dust(fx, heel.x, heel.y, 1, [40, 110], {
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
      draw: (g) =>
        heap(g, foot, 60 * size * narrowed(up), h, cos * 14 * size, i * 5),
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
  // It comes in as it grows, not whole under a foot.
  alpha *= smoothstep(12, 48, long);
  if (alpha <= 0.01) return;
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    // Always in the same places on the floor: it grows, it doesn't stir.
    step = 12,
    n = Math.max(2, Math.ceil(long / step)),
    along = (i: number) => Math.min(long, i * step),
    /** How far it is from the nearer of its two ends. */
    inside = (i: number) => Math.min(along(i), long - along(i)),
    at = (i: number, o: number, up = 0): Pt => {
      const d = along(i);
      return {
        x: from.x + cos * d - sin * o,
        y: from.y + sin * d + cos * o * SQ - up,
      };
    },
    spots = Array.from({ length: n + 1 }, (_, i) => i),
    // Banks and all, it comes to a point where it dug in and where it stops:
    // no end is cut off square.
    taper = (i: number) => smoothstep(0, 40, inside(i)),
    // Ragged all along.
    half = (i: number, s: number) =>
      FURROW * Math.sin((Math.PI / 2) * Math.min(1, inside(i) / 60)) +
      4 * hash(i * 3 + s) * taper(i),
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
        (5 + 8 * hash(i * 5 + side)) * taper(i) * (1 - 0.45 * settled),
      foot = (i: number, o: number) =>
        at(i, side * (half(i, side) + o * taper(i)));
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
    run = chargeRun(charge, a, follow),
    lasts = a.range / Math.max(1, a.speed) + RUN_LATE + HEALS,
    back = { angle: angle + Math.PI, spread: 0.9 };
  fx.ultimate(color, 800);
  fx.shake(240, 0.006);
  // Side by side: from one point their shades would lie on one another, a
  // black spot.
  for (const o of [-24, -8, 8, 24])
    rocks(fx, x + o, y + FEET, 3, [100, 280], [160, 420], {
      ...back,
      size: [2.5, 6],
    });
  dust(fx, x, y + FEET, 5, [90, 230], { ...back, size: [11, 19] });
  let brokeAt: number | undefined;
  shot(lasts * 1000, (k) => {
    const t = k * lasts,
      { head, after: since } = run(t),
      at = { x: x + cos * head, y: y + sin * head + FEET };
    if (charge.hit) brokeAt ??= t;
    // Its warning goes with a fade once it runs.
    if (t < UNMARKS) {
      const left = 1 - smoothstep(0, UNMARKS, t);
      laneMark(fx, { x, y }, angle, a.range, 1, left);
      laneArrows(fx, { x, y }, angle, a.range, left);
    }
    const broken = brokeAt === undefined ? 0 : t - brokeAt,
      // The crest rolls back over the end of the furrow.
      buried =
        charge.metAt === undefined
          ? Infinity
          : charge.metAt -
            // On under its rim: no gap between them as that sinks.
            0.85 *
              crestAt(a.explosion ?? BLAST, rolledBy(fx, broken)) *
              shownAt(fx, broken);
    furrow(
      fx,
      { x, y: y + FEET - 3 },
      angle,
      Math.min(head + 14, buried),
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
      shownAt(fx, t) *
        (brokeAt === undefined
          ? 1 - smoothstep(0, SETTLES, since)
          : 1 - smoothstep(0, BROKEN, broken)),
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

/**
 * What is left of the break at `k` of its time: the crest round it sinks
 * first, solid to the last, then the floor it buried goes, so the court never
 * shows through inside a rim that still stands.
 */
export const heals = (k: number) => ({
  rim: 1 - smoothstep(0.55, 0.84, k),
  buried: 1 - smoothstep(0.8, 1, k),
});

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
    r = a.explosion ?? BLAST,
    at = { x, y },
    // It keeps going the way it came: higher and further ahead.
    ahead = (angle: number) =>
      way === undefined ? 0.5 : 0.5 + 0.5 * Math.cos(angle - way);
  fx.mark({ look: CRACKED, x, y, r: r * 0.9, life: 4 });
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
      rolled = rolledBy(fx, t),
      shown = shownAt(fx, t),
      left = shown * (1 - smoothstep(0.55, 1, k)),
      { rim, buried } = heals(k),
      spread = crestAt(r, rolled);
    // The floor it buries: dark and torn at its rim, and dry and pale in the
    // middle, where it is spread thin, so Wombolder stands out on it.
    for (const [size, c, alpha] of [
      [1, DEEP, 0.9],
      [0.88, SOIL, 0.8],
      [0.76, mixColour(SOIL, DRY, 0.5), 0.85],
      [0.64, DRY, 0.85],
    ])
      fx.ground.fillStyle(c, alpha * buried * shown).fillPoints(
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
      const edge = shown * (1 - smoothstep(0.35, 0.65, t));
      floorRing(fx.floorSolid, at, r, 7, INK, 0.55 * edge);
      floorRing(fx.floorSolid, at, r, 3.4, SAND, edge);
    });
    const things: { y: number; draw: (g: G) => void }[] = [],
      fighters = [...fx.fighters()];
    for (const h of heaps) {
      // Seen end on at the sides: narrow there, so none lies past the edge.
      const broad = 0.45 + 0.55 * Math.abs(Math.sin(h.a)),
        foot = onRing(x, y, spread * (0.85 + 0.15 * broad), h.a),
        // Rears as it starts, breaks lower as it widens, then sinks.
        up = (fx.reduced ? 1 : pop(smoothstep(-0.01, 0.1, t))) * rim,
        high = (15 + 30 * (1 - rolled) * (0.7 + 0.6 * ahead(h.a))) * up;
      things.push({
        y: foot.y,
        draw: (g) =>
          heap(
            g,
            foot,
            h.w * broad * (0.35 + 0.65 * (spread / r)) * narrowed(up),
            high,
            Math.cos(h.a) * (4 + 14 * (1 - rolled)),
            h.seed,
            shown,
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
        // Small until they are out of each other's way.
        size = s.r * smoothstep(-6, 40, out),
        foot = onRing(x, y, 14 + out, s.a),
        middle = foot.y - size * 0.7 - hop,
        turn = (out / s.r) * (Math.cos(s.a) < 0 ? -1 : 1) + s.a;
      things.push({
        // It rolls behind whoever it would pass before: over nobody's face.
        y: standHidingNoOne(fighters, foot.y, {
          left: foot.x - size,
          right: foot.x + size,
          top: middle - size,
          bottom: middle + size,
        }),
        draw: (g) => {
          footShade(
            fx,
            foot.x,
            foot.y,
            size * 1.8,
            (0.7 * left) / (1 + hop / 30),
          );
          boulder(
            g,
            { x: foot.x, y: middle },
            size,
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
