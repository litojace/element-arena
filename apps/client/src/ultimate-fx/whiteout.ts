import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type G } from "../fx-kits";
import { clamp01, pop } from "../skins/fx-timing";
import { hold, type Moment } from "./held";
import { SQ, floorRing, landingOf, leaf, onRing, type Pt } from "./solids";

/**
 * Glacelle · Whiteout: "A blizzard at your aim: the first gust freezes, the
 * rest sting." A blizzard has a direction: snow drives across from the left,
 * covers the floor and piles up in drifts along the edge, deepest on the far
 * side. The first gust freezes the edge and the ground at the aim into ice
 * flowers; each gust after it sends a bank of powder across. Then the wind
 * drops, the last flakes settle and it all melts.
 *
 * Drifts and flowers stand among the fighters, no higher than a knee; the
 * snow in the air is thin streaks, so nobody is ever lost in it.
 */
const WHITE = 0xffffff;
const SNOW = 0xf1f9ff;
const SHADE = 0x9cc3e4;
const DEEP = 0x35608f;

/** Seconds it takes to melt. */
const MELTS = 0.8;

/** One lump of snow, piled by a wind from the left: long lee, steep front. */
function drift(g: G, foot: Pt, w: number, h: number, alpha: number) {
  if (h < 1 || alpha <= 0) return;
  const top = (k: number) => Math.sin(Math.PI * k ** 1.35) ** 0.8,
    line = (from: number, to: number, high: number, lower = 0) =>
      Array.from({ length: 13 }, (_, i) => {
        const k = from + ((to - from) * i) / 12;
        return {
          x: foot.x + (k - 0.5) * w,
          y: foot.y - top(k) * high + lower,
        };
      }),
    belly = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8) * Math.PI;
      return {
        x: foot.x + (Math.cos(a) * w) / 2,
        y: foot.y + Math.sin(a) * w * 0.13,
      };
    });
  g.fillStyle(DEEP, 0.55 * alpha).fillPoints(
    [...line(0, 1, h + 1.8), ...belly.map((p) => ({ x: p.x, y: p.y + 1.6 }))],
    true,
  );
  g.fillStyle(SHADE, alpha).fillPoints([...line(0, 1, h), ...belly], true);
  // Its sunlit back, up to the crest.
  g.fillStyle(SNOW, alpha).fillPoints(
    [...line(0.02, 0.8, h), ...line(0.02, 0.72, h * 0.38).reverse()],
    true,
  );
}

/** An ice flower: a fan of crystal blades, lit left and shaded right. */
function iceFlower(g: G, foot: Pt, size: number, seed: number, color: number) {
  if (size < 2) return;
  const blades = 5;
  // The outer ones first, the tall middle one in front.
  for (const i of [0, 4, 1, 3, 2]) {
    const lean = (i - 2) * 0.46 + (hash(seed + i) - 0.5) * 0.2,
      long = size * (1 - Math.abs(i - 2) * 0.17),
      tip = {
        x: foot.x + Math.sin(lean) * long,
        y: foot.y - Math.cos(lean) * long,
      },
      half = size * 0.15;
    leaf(
      g,
      foot,
      { x: tip.x + Math.sin(lean) * 2.5, y: tip.y - 2.5 },
      half + Math.min(1.8, size * 0.08),
      DEEP,
      1,
    );
    leaf(
      g,
      foot,
      tip,
      half,
      mixColour(color, i < blades / 2 ? WHITE : SHADE, 0.55),
      1,
    );
    leaf(
      g,
      { x: foot.x - half * 0.3, y: foot.y },
      { x: tip.x - half * 0.15, y: tip.y + long * 0.1 },
      half * 0.36,
      WHITE,
      0.9,
    );
  }
}

/**
 * The snow lying on the floor: long tongues the wind has combed out to the
 * right, the court dark between them, creeping along as they are blown.
 */
function snowfield(fx: Fx, z: Zone, cover: number, now: number) {
  if (cover <= 0.01) return;
  const g = fx.ground,
    rows = fx.lavish ? 21 : 13,
    r = z.radius * 0.95;
  g.fillStyle(DEEP, 0.4 * cover).fillEllipse(z.x, z.y, r * 2, r * 2 * SQ, 64);
  for (let i = 0; i < rows; i++) {
    const v = ((i + 0.5) / rows) * 1.88 - 0.94,
      wide = Math.sqrt(1 - v * v) * r,
      y = z.y + v * r * SQ,
      high = ((r * SQ) / rows) * 1.25;
    for (let n = 0; n < 2; n++) {
      const s = z.id + i * 5.3 + n * 17,
        long = wide * (0.62 + 0.5 * hash(s)) * smoothstep(0, 0.8, cover),
        // Blown along, and back at the start once it has thinned to nothing.
        k = (n / 2 + hash(s + 2) * 0.3 + now / (5200 + 2400 * hash(s + 4))) % 1,
        thick = high * Math.sin(k * Math.PI) ** 0.6,
        head = z.x + (k * 2.1 - 1.05) * wide + long * 0.4,
        x1 = Math.min(z.x + wide, head),
        x0 = Math.max(z.x - wide, head - long);
      if (x1 - x0 < 12) continue;
      const tongue = (lower: number, share: number) =>
        [
          [0, 0],
          [0.3, -0.45],
          [0.72, -0.62],
          [0.94, -0.34],
          [1, 0.05],
          [0.9, 0.36],
          [0.55, 0.42],
        ].map(([u, w]) => ({
          x: x0 + (x1 - x0) * u * share,
          y: y + w * thick * share + lower,
        }));
      g.fillStyle(SHADE, 0.85 * cover).fillPoints(tongue(2.6, 1), true);
      g.fillStyle(SNOW, 0.92 * cover).fillPoints(tongue(0, 0.985), true);
    }
  }
}

/** Snow in the air inside the storm's own ground, driven to the right. */
function driven(
  fx: Fx,
  at: Pt,
  r: number,
  seed: number,
  now: number,
  force: number,
  count: number,
) {
  if (force <= 0.02) return;
  const g = fx.solid;
  for (let i = 0; i < count; i++) {
    const v = hash(seed + i) * 1.84 - 0.92,
      wide = Math.sqrt(1 - v * v),
      far = hash(seed + i * 3.1),
      k = (now / (620 + 460 * far) + hash(seed + i * 7.3)) % 1,
      x = at.x + (k * 2 - 1) * wide * r,
      y = at.y + v * r * SQ - (10 + 62 * far) + k * 16,
      shown = Math.sin(k * Math.PI) ** 0.7 * force;
    // A dark edge under each, or white would be lost on the snow.
    if (i % 5 === 0) {
      const size = 2.6 + 1.8 * far;
      g.fillStyle(DEEP, 0.6 * shown).fillCircle(x, y, size + 1.3);
      g.fillStyle(WHITE, shown).fillCircle(x, y, size);
      continue;
    }
    const long = 20 + 34 * far,
      thin = 2 + far;
    leaf(
      g,
      { x: x - long, y: y - 5 },
      { x: x + 1.5, y: y + 1 },
      thin + 1.3,
      DEEP,
      0.5 * shown,
    );
    leaf(g, { x: x - long, y: y - 5 }, { x, y }, thin, WHITE, shown);
  }
}

/** The bank of powder a gust pushes across, `k` 0 to 1 of the way. */
function powder(fx: Fx, z: Zone, k: number, strength: number) {
  if (k <= 0 || k >= 1) return;
  const puffs = fx.lavish ? 7 : 4;
  for (let i = 0; i < puffs; i++) {
    const v = ((i + 0.5) / puffs) * 1.6 - 0.8,
      wide = Math.sqrt(1 - v * v),
      // Its front bows out where nothing slows it.
      x = z.x + (k * 2 - 1 - 0.18 * v * v) * wide * z.radius,
      y = z.y + v * z.radius * SQ - 8;
    fx.soft(
      x,
      y,
      z.radius * 0.24,
      SNOW,
      strength * Math.sin(k * Math.PI) * 0.62,
      0.7,
    );
  }
}

/** Its true edge: at the server's radius, drawn whatever the level. */
function edge(fx: Fx, at: Pt, r: number, color: number, shown: number) {
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(color, 0.12 * shown)
      .fillEllipse(at.x, at.y, r * 2, r * 2 * SQ, 64);
    floorRing(fx.floorSolid, at, r, 7, DEEP, 0.6 * shown);
    floorRing(fx.floorSolid, at, r, 3, mixColour(color, WHITE, 0.6), shown);
  });
}

export function whiteoutWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    at = landingOf(a, x, y, angle, aimX, aimY);
  edge(fx, at, a.radius, color, 1);
  driven(fx, at, a.radius, 5, fx.reduced ? 0 : now, 0.7 * k, 12);
  // Glacelle breathes the cold in: flakes drawn to her from all round.
  if (fx.reduced) return;
  for (let i = 0; i < 9; i++) {
    const in_ = (k * 1.6 + hash(i)) % 1,
      a0 = i * 2.4 + in_ * 1.6,
      d = 58 * (1 - in_) + 12,
      p = { x: x + Math.cos(a0) * d, y: y - 20 + Math.sin(a0) * d * SQ };
    fx.solid
      .fillStyle(DEEP, 0.4 * in_)
      .fillCircle(p.x, p.y, 3.6)
      .fillStyle(WHITE, in_)
      .fillCircle(p.x, p.y, 2.6);
  }
}

/** Everything standing on the storm's edge and at its middle. */
function standing(
  fx: Fx,
  z: Zone,
  piled: number,
  frozen: number,
  left: number,
) {
  const r = z.radius,
    count = fx.lavish ? 26 : 16,
    things: { foot: Pt; draw: (g: G) => void }[] = [];
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.3 * hash(z.id + i)) / count) * TAU,
      lee = 0.5 + 0.5 * Math.cos(a),
      foot = onRing(z.x, z.y, r * (0.93 + 0.04 * hash(i * 3)), a),
      w = ((r * TAU) / count) * (1.05 + 0.5 * hash(i * 7 + z.id)),
      h = (8 + 15 * lee + 5 * hash(i * 5)) * piled * left;
    things.push({ foot, draw: (g) => drift(g, foot, w, h, left) });
  }
  const flowers = fx.lavish ? 11 : 7;
  for (let i = 0; i < flowers; i++) {
    const a = ((i + 0.5) / flowers) * TAU + hash(z.id + i * 9) * 0.3,
      foot = onRing(z.x, z.y, r * 0.955, a),
      size = 34 + 13 * hash(z.id + i * 4),
      up = pop(clamp01(frozen * 1.6 - (0.6 * i) / flowers));
    foot.y += 3;
    things.push({
      foot,
      draw: (g) => iceFlower(g, foot, size * up * left, i + z.id, z.color),
    });
  }
  // Round the feet of whoever it was aimed at: low, and never over them.
  for (let i = 0; i < 6; i++) {
    const foot = onRing(z.x, z.y + 18, 39, (i / 6) * TAU + 0.3);
    things.push({
      foot,
      draw: (g) =>
        iceFlower(
          g,
          foot,
          (15 + 6 * hash(i + z.id)) * pop(frozen) * left,
          i * 3 + z.id,
          z.color,
        ),
    });
  }
  things.sort((p, q) => p.foot.y - q.foot.y);
  for (const { foot, draw } of things) draw(fx.stand(foot.y));
}

/** Frost running out over the floor from the middle as it freezes. */
function frost(fx: Fx, z: Zone, k: number, alpha: number) {
  if (k <= 0 || alpha <= 0) return;
  const g = fx.floorSolid;
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.4 * hash(z.id + i)) / 7) * TAU,
      long = z.radius * 0.82 * ease(k),
      p = onRing(z.x, z.y, 30, a),
      q = onRing(z.x, z.y, 30 + long, a);
    g.lineStyle(3, WHITE, 0.9 * alpha).lineBetween(p.x, p.y, q.x, q.y);
    for (const share of [0.35, 0.6, 0.82]) {
      const from = onRing(z.x, z.y, 30 + long * share, a);
      for (const side of [-1, 1]) {
        const to = {
          x: from.x + Math.cos(a + side * 0.8) * 24 * (1.1 - share) * k,
          y: from.y + Math.sin(a + side * 0.8) * 24 * (1.1 - share) * k * SQ,
        };
        g.lineStyle(2.2, WHITE, 0.8 * alpha).lineBetween(
          from.x,
          from.y,
          to.x,
          to.y,
        );
      }
    }
  }
}

function drawStorm(fx: Fx, { held: z, age, gone }: Moment<Zone>) {
  const { tickDelay = 0.3, tickInterval = 0.45 } = z.ability,
    now = fx.reduced ? 0 : fx.time,
    since = age - tickDelay,
    left = 1 - smoothstep(0.25, 1, gone),
    calm = 1 - smoothstep(0, 0.45, gone),
    frozen = fx.reduced ? Number(since >= 0) : clamp01(since / 0.35),
    beat = since < 0 ? 1 : clamp01((since % tickInterval) / tickInterval),
    first = since >= 0 && since < tickInterval;
  snowfield(fx, z, smoothstep(0, 0.5, age) * left, now);
  if (calm > 0) edge(fx, z, z.radius, z.color, calm);
  frost(fx, z, frozen, 0.8 * left * (1 - smoothstep(0.45, 1, since)));
  standing(fx, z, 0.25 + 0.75 * smoothstep(0, 1.6, age), frozen, left);
  driven(
    fx,
    z,
    z.radius,
    z.id,
    now,
    Math.min(1, 0.7 + age) * calm * (0.75 + 0.25 * (1 - beat)),
    fx.lavish ? 58 : 24,
  );
  if (!gone && !fx.reduced) powder(fx, z, beat, first ? 1 : 0.7);
}

/** The zone, held while the server keeps it. */
export function whiteout(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    { duration, tickDelay = 0.3 } = z.ability;
  if (progress * duration >= tickDelay)
    fx.trail(`whiteout${z.id}`, 999, () => {
      fx.ultimate(z.color, 850);
      fx.shake(240, 0.006);
      // Ice thrown up along the edge as it freezes.
      for (let i = 0; i < (fx.lavish ? 11 : 6); i++)
        fx.burst({
          ...onRing(z.x, z.y, z.radius * 0.95, (i / 11) * TAU),
          z: 6,
          count: 2,
          kind: "debris",
          color: [WHITE, SHADE, z.color],
          speed: [30, 110],
          up: [110, 260],
          life: [0.45, 0.8],
          size: [1.6, 3.2],
          grav: 1000,
          bounce: 0.35,
        });
    });
  hold(g.scene, `whiteout:${z.id}`, z, MELTS, drawStorm);
}
