import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type G } from "../fx-kits";
import { CREAM, GOLD, glitter, healPlus } from "../skill-fx-light-bits";
import { clamp01, pop } from "../skins/fx-timing";
import { SQ, floorArc, leaf, type Pt } from "./solids";

/**
 * Sunbara · Sunlink: "Link your sun to the ally nearest your aim." A broad
 * ribbon of sunlight rolls out from the yuzu on Sunbara's head to the ally's
 * feet, little suns roll along it, and where it lands a sunflower opens and
 * turns under the ally while it heals. When the link ends the ribbon rolls
 * itself up toward the ally and the flower closes.
 *
 * battle/arena-scene.ts says each frame who is linked (`holdSunlink`), and
 * then has every ribbon drawn (`drawSunlinks`): one that is no longer held
 * rolls up where it last hung.
 */
const INK = 0x7a3b12;
const YELLOW = 0xffd145;
const ORANGE = 0xf08a24;
const BROWN = 0x6b3a1a;
const LEAF = 0x7ccf5a;

/** Seconds to roll out, and to roll up again. */
const OUT = 0.32;
const UP = 0.4;
/** Half the ribbon's width. */
const HALF = 8.5;

interface Ends {
  x: number;
  y: number;
  tx: number;
  ty: number;
}
interface Ribbon extends Ends {
  since: number;
  /** When it was last held (the scene's clock, ms). */
  at: number;
}
const ribbons = new WeakMap<Phaser.Scene, Map<string, Ribbon>>();

/** `id`'s sun is linked this frame, from (x, y) to the ally at (tx, ty). */
export function holdSunlink(scene: Phaser.Scene, id: string, ends: Ends) {
  const now = fxFor(scene).time,
    held = ribbons.get(scene) ?? new Map<string, Ribbon>(),
    was = held.get(id);
  ribbons.set(scene, held);
  held.set(id, { ...ends, since: was?.since ?? now, at: now });
}

/** Every ribbon in the scene this frame, held or rolling up. */
export function drawSunlinks(scene: Phaser.Scene) {
  const held = ribbons.get(scene);
  if (!held?.size) return;
  const fx = fxFor(scene);
  for (const [id, r] of held) {
    const free = (fx.time - r.at) / 1000;
    if (free > UP || (fx.reduced && free > 0)) held.delete(id);
    else drawRibbon(fx, r, (fx.time - r.since) / 1000, clamp01(free / UP));
  }
}

function drawRibbon(fx: Fx, r: Ribbon, age: number, rolled: number) {
  const feet = WORLD_ART.fighterFeet,
    at = { x: r.tx, y: r.ty + feet },
    len = Math.hypot(r.tx - r.x, r.ty - r.y),
    now = fx.reduced ? 0 : fx.time,
    out = fx.reduced ? 1 : ease(clamp01(age / OUT)),
    self = len < 4,
    open =
      pop(clamp01(self ? age / 0.3 : (age - OUT * 0.8) / 0.3)) *
      (1 - smoothstep(0.5, 1, rolled));
  sunflower(fx, at, fx.reduced ? 1 - rolled : open, now / 2400);
  if (self) sunsRound(fx, at, open, now);
  else {
    const path = pathOf(r, len);
    band(fx, r, path, ease(rolled), out, now);
  }
  if (rolled === 0 && open > 0.6) healing(fx, r, now);
}

/** Over the floor from the yuzu to the ally's feet, bowed up like a leap. */
function pathOf(r: Ends, len: number): (t: number) => Pt {
  const ux = (r.tx - r.x) / len,
    uy = (r.ty - r.y) / len,
    from = { x: r.x, y: r.y - 44 },
    to = {
      x: r.tx - ux * 38,
      y: r.ty + WORLD_ART.fighterFeet - uy * 38 * SQ - 2,
    },
    lift = Math.min(64, 22 + len * 0.13),
    c1 = { x: from.x + (to.x - from.x) * 0.3, y: from.y - lift },
    c2 = { x: to.x - (to.x - from.x) * 0.2, y: to.y - lift * 1.25 };
  return (t) => {
    const u = 1 - t,
      k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return {
      x: k[0] * from.x + k[1] * c1.x + k[2] * c2.x + k[3] * to.x,
      y: k[0] * from.y + k[1] * c1.y + k[2] * c2.y + k[3] * to.y,
    };
  };
}

/** The ribbon between `a` and `b` of its way, with a roll at its open end. */
function band(
  fx: Fx,
  r: Ends,
  path: (t: number) => Pt,
  a: number,
  b: number,
  now: number,
) {
  if (b - a < 0.02) return;
  // Behind both of them, so it never covers a face.
  const g = fx.stand(Math.min(r.y, r.ty) + WORLD_ART.fighterFeet - 16),
    n = 22,
    // It ripples as cloth does, still where it is tied.
    at = (t: number): Pt => {
      const p = path(t);
      return {
        x: p.x,
        y: p.y + Math.sin(t * 11 - now / 260) * 4.5 * Math.sin(t * Math.PI),
      };
    },
    spots = Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n,
        p = at(t),
        q = at(Math.min(1, t + 0.02)),
        o = at(Math.max(0, t - 0.02)),
        long = Math.max(0.01, Math.hypot(q.x - o.x, q.y - o.y));
      return { t, p, nx: -(q.y - o.y) / long, ny: (q.x - o.x) / long };
    }),
    edge = (side: number, half: number) =>
      spots.map((s) => ({
        x: s.p.x + s.nx * half * side,
        y: s.p.y + s.ny * half * side,
      }));
  // Its shade on the floor, straight under it.
  const ground = (t: number): Pt => ({
    x: r.x + (r.tx - r.x) * t + 4,
    y: r.y + (r.ty - r.y) * t + WORLD_ART.fighterFeet + 3,
  });
  fx.floorSolid
    .lineStyle(13, 0x3a2412, 0.16)
    .lineBetween(ground(a).x, ground(a).y, ground(b).x, ground(b).y);
  g.fillStyle(INK, 1).fillPoints(
    [...edge(-1, HALF + 2), ...edge(1, HALF + 2).reverse()],
    true,
  );
  const top = edge(-1, HALF),
    low = edge(1, HALF),
    mid = edge(1, HALF * 0.35);
  for (let i = 0; i < n; i++) {
    // Lit where it turns up to the sky, deeper where it turns away.
    const t = spots[i].t,
      turn = 0.5 + 0.5 * Math.cos(t * 11 - now / 260),
      face = mixColour(YELLOW, CREAM, 0.6 * turn);
    g.fillStyle(face, 1).fillPoints(
      [top[i], top[i + 1], low[i + 1], low[i]],
      true,
    );
    g.fillStyle(mixColour(ORANGE, YELLOW, 0.55 * turn), 1).fillPoints(
      [mid[i], mid[i + 1], low[i + 1], low[i]],
      true,
    );
  }
  if (b < 1) roll(g, at(b), 5 + 8 * (1 - b), now);
  if (a > 0) roll(g, at(a), 5 + 7 * a, -now);
  // The suns ride its upper edge from Sunbara to the ally, rolling.
  const count = fx.lavish ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const t = (now / 1300 + (i + 0.5) / count) % 1,
      shown = smoothstep(0, 0.12, t) * (1 - smoothstep(0.9, 1, t));
    if (t < a + 0.03 || t > b - 0.03) continue;
    const p = at(t);
    littleSun(g, { x: p.x, y: p.y - HALF - 6 * shown }, 7.5 * shown, t * 14);
  }
}

/** The part still rolled up: the end of a roll of ribbon. */
function roll(g: G, p: Pt, r: number, turn: number) {
  g.fillStyle(INK, 1).fillCircle(p.x, p.y, r + 2);
  g.fillStyle(YELLOW, 1).fillCircle(p.x, p.y, r);
  g.lineStyle(2, ORANGE, 1).strokePoints(
    Array.from({ length: 18 }, (_, i) => {
      const a = turn / 40 + i * 0.62,
        d = r * (1 - i / 18);
      return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
    }),
  );
}

/** A small sun: a face of light and eight rays, turned by `turn`. */
function littleSun(g: G, p: Pt, r: number, turn: number) {
  if (r < 1) return;
  const star = (d: number, dent: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = turn + (i * TAU) / 16,
        k = i % 2 ? dent : d;
      return { x: p.x + Math.cos(a) * k, y: p.y + Math.sin(a) * k };
    });
  g.fillStyle(INK, 1).fillPoints(star(r * 1.75, r * 1.15), true);
  g.fillStyle(ORANGE, 1).fillPoints(star(r * 1.48, r * 0.92), true);
  g.fillStyle(YELLOW, 1).fillCircle(p.x, p.y, r * 0.92);
  g.fillStyle(CREAM, 1).fillCircle(p.x - r * 0.2, p.y - r * 0.24, r * 0.5);
}

/** A sunflower lying open on the floor, `open` 0 to 1. */
function sunflower(fx: Fx, at: Pt, open: number, turn: number) {
  if (open <= 0.03) return;
  const g = fx.ground,
    petals = 13,
    point = (a: number, d: number): Pt => ({
      x: at.x + Math.cos(a) * d * open,
      y: at.y + Math.sin(a) * d * open * SQ,
    });
  g.fillStyle(0x3a2412, 0.24).fillEllipse(
    at.x + 3,
    at.y + 4,
    96 * open,
    96 * open * SQ,
    36,
  );
  for (const [shift, long, half, color] of [
    [0.5, 50, 9, ORANGE],
    [0, 44, 8.5, YELLOW],
  ])
    for (let i = 0; i < petals; i++) {
      const a = turn + ((i + shift) * TAU) / petals;
      leaf(g, point(a, 10), point(a, long + 2.5), (half + 2) * open, INK, 1);
      leaf(g, point(a, 10), point(a, long), half * open, color, 1);
    }
  for (const [d, color] of [
    [19, INK],
    [17, BROWN],
    [11, mixColour(BROWN, 0x000000, 0.3)],
  ])
    g.fillStyle(color, 1).fillEllipse(
      at.x,
      at.y,
      d * 2 * open,
      d * 2 * SQ * open,
      28,
    );
  g.fillStyle(ORANGE, 0.9);
  for (let i = 0; i < 12; i++) {
    const p = point(turn + i * 2.4, 3.6 * Math.sqrt(i + 1.5));
    g.fillCircle(p.x, p.y, 1.4 * open);
  }
  // Its warmth on the floor round it.
  fx.glow(at.x, at.y, 58 * open, GOLD, 0.22, true);
}

/** Linked to itself: the little suns roll round the flower instead. */
function sunsRound(fx: Fx, at: Pt, open: number, now: number) {
  if (open <= 0.1) return;
  floorArc(fx.ground, at.x, at.y, 58, 0, TAU, 3, ORANGE, 0.5 * open);
  const suns = [0, 1, 2]
    .map((i) => now / 700 + (i * TAU) / 3)
    .sort((p, q) => Math.sin(p) - Math.sin(q));
  for (const a of suns) {
    const p = { x: at.x + Math.cos(a) * 58, y: at.y + Math.sin(a) * 58 * SQ };
    littleSun(fx.stand(p.y), { x: p.x, y: p.y - 8 }, 7.5 * open, a * 6);
  }
}

/** Pluses rising off the ally, one every quarter second as the heal ticks. */
function healing(fx: Fx, r: Ends, now: number) {
  const tick = Math.floor(now / 250),
    phase = (now % 250) / 250;
  for (let i = 0; i < 3; i++) {
    const n = tick - i,
      k = (phase + i) / 3,
      a = hash(n * 7) * TAU;
    healPlus(
      fx,
      r.tx + Math.cos(a) * 18,
      r.ty - 30 - k * 36,
      6,
      n % 2 ? LEAF : GOLD,
      k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85,
    );
  }
}

/** The cast: warm light over the court, and gold shaken off the yuzu. */
export function sunlinkCast(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
) {
  const fx = fxFor(scene);
  fx.ultimate(GOLD, 900);
  glitter(fx, x, y - 24, 16, color, 1);
}
