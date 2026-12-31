import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type G } from "../fx-kits";
import { CREAM, GOLD, glitter, healPlus } from "../fx-bits/light";
import { under } from "../skill-light/lamp";
import { litLine } from "../skill-light/line";
import { clamp01, pop } from "../skins/fx-timing";
import { hold, type Moment } from "./held";
import { SQ, leaf, discArc, type Pt } from "./solids";

/**
 * Sunbara · Sunlink: "Link your sun to the ally nearest your aim." A slim
 * ribbon of sunlight rolls out from the yuzu on Sunbara's head to the ally's
 * feet, little suns roll along it, and where it lands a sunflower opens and
 * turns under the ally while it heals. When the link ends the ribbon rolls
 * itself up toward the ally, and it and the flower fade: nothing shrinks.
 *
 * battle/arena-scene.ts says each frame who is linked (`holdSunlink`); a
 * ribbon no longer held rolls up where it last hung (held.ts).
 */
const INK = 0x7a3b12;
const YELLOW = 0xffd145;
const ORANGE = 0xf08a24;
const BROWN = 0x6b3a1a;
const LEAF = 0x7ccf5a;

/** Seconds to roll out (its ally heals from the first moment), and to roll up
 * again. */
const OUT = 0.1;
const UP = 0.4;
/** Half the ribbon's width. */
const HALF = 5;
/** How far its light spreads past its edge, and its ink line's width. */
const SOFT = 4;
const LINE = 1.2;
/** How near the middle of the flower it ends: at its dark heart. */
const HEART = 22;
/** The yuzu on Sunbara's head, over the point it sorts by. */
const YUZU = 38;

interface Ends {
  x: number;
  y: number;
  tx: number;
  ty: number;
  /** Who the ally is: what is left once it lets go stays with them. */
  ally?: string;
}

/** `id`'s sun is linked this frame, from (x, y) to the ally at (tx, ty). */
export function holdSunlink(scene: Phaser.Scene, id: string, ends: Ends) {
  hold(scene, `sunlink:${id}`, ends, UP, (fx, m) => {
    drawRibbon(fx, m);
    const { x, y, tx, ty } = m.held,
      out = ease(clamp01(m.age / OUT));
    litLine(
      scene,
      "sun",
      YELLOW,
      under({ x, y }),
      under({ x: x + (tx - x) * out, y: y + (ty - y) * out }),
      smoothstep(0, 0.12, m.age) * (1 - m.gone),
    );
  });
}

function drawRibbon(fx: Fx, { held, age, gone: rolled }: Moment<Ends>) {
  // Where the ally is by now, if this screen still shows them.
  const here = rolled > 0 && held.ally ? fx.follow(held.ally)() : undefined,
    r = here ? { ...held, tx: here.x, ty: here.y } : held,
    feet = WORLD_ART.fighterFeet,
    at = { x: r.tx, y: r.ty + feet },
    len = Math.hypot(r.tx - r.x, r.ty - r.y),
    now = fx.reduced ? 0 : fx.time,
    out = fx.reduced ? 1 : ease(clamp01(age / OUT)),
    self = Math.hypot(held.tx - held.x, held.ty - held.y) < 4,
    open = fx.reduced
      ? 1
      : pop(clamp01(self ? age / 0.3 : (age - OUT * 0.8) / 0.3)),
    shown = fx.reduced ? 1 - rolled : 1 - smoothstep(0.5, 1, rolled);
  sunflower(fx, at, open, now / 2400, shown);
  if (self) sunsRound(fx, at, open, now, shown);
  else {
    const path = pathOf(r, len);
    // It lets go slowly: its roll grows as it comes away from the yuzu.
    band(fx, r, path, smoothstep(0, 1, rolled), out, now);
  }
  if (rolled === 0 && open > 0.6) healing(fx, r, now);
}

/** Over the floor from the yuzu to the ally's feet, bowed up like a leap. */
function pathOf(r: Ends, len: number): (t: number) => Pt {
  const ux = (r.tx - r.x) / len,
    uy = (r.ty - r.y) / len,
    from = { x: r.x, y: r.y - YUZU },
    to = {
      x: r.tx - ux * HEART,
      y: r.ty + WORLD_ART.fighterFeet - uy * HEART * SQ - 2,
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

/** Its width along the way: a point at each end, full in the middle. */
const widthAt = (t: number) =>
  0.16 + 0.84 * smoothstep(0, 0.3, t) * (1 - smoothstep(0.7, 1, t));
/**
 * How solid it is along the way: half see-through all through its middle,
 * where it hangs over the court, so whoever walks under it can be seen.
 */
export const solidAt = (t: number) =>
  1 - 0.45 * smoothstep(0.04, 0.2, t) * (1 - smoothstep(0.84, 0.96, t));

/** The ribbon between `a` and `b` of its way, with a roll at its open end. */
function band(
  fx: Fx,
  r: Ends,
  path: (t: number) => Pt,
  a: number,
  b: number,
  now: number,
) {
  if (b - a < 0.002 || a >= 0.8) return;
  // Behind both of them, so it never covers a face.
  const g = fx.stand(Math.min(r.y, r.ty) + WORLD_ART.fighterFeet - 16),
    n = 26,
    // It fades while there is still a good length of it.
    shown = 1 - smoothstep(0.45, 0.8, a),
    // The last of it as it rolls up goes thin, not as a splinter.
    last = Math.min(1, (b - a) / 0.3),
    // A slow wave runs along it from Sunbara to the ally, still at its ends.
    wave = (t: number) => t * 9 - now / 300,
    at = (t: number): Pt => {
      const p = path(t);
      return {
        x: p.x,
        y: p.y + Math.sin(wave(t)) * 4 * Math.sin(t * Math.PI),
      };
    },
    spots = Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n,
        p = at(t),
        q = at(Math.min(1, t + 0.02)),
        o = at(Math.max(0, t - 0.02)),
        long = Math.max(0.01, Math.hypot(q.x - o.x, q.y - o.y));
      return {
        t,
        p,
        wide: widthAt(t) * last,
        nx: -(q.y - o.y) / long,
        ny: (q.x - o.x) / long,
      };
    }),
    // A line along it, `k` of its half width and `px` more off its middle.
    edge = (k: number, px = 0) =>
      spots.map((s) => {
        const d = (HALF * k + px) * s.wide;
        return { x: s.p.x + s.nx * d, y: s.p.y + s.ny * d };
      });
  // Its shade on the floor, straight under it.
  const ground = (t: number): Pt => ({
    x: r.x + (r.tx - r.x) * t + 4,
    y: r.y + (r.ty - r.y) * t + WORLD_ART.fighterFeet + 3,
  });
  const shadeEdge = (side: number) =>
    spots.map((s) => {
      const p = ground(s.t),
        long = Math.max(1, Math.hypot(r.tx - r.x, r.ty - r.y)),
        // Thin where the ribbon is still rolled up, not cut off.
        open =
          (a > 0 ? smoothstep(a, a + 0.15, s.t) : 1) *
          (b < 1 ? 1 - smoothstep(b - 0.15, b, s.t) : 1),
        d = (side * 4 * s.wide * open) / long;
      return { x: p.x - (r.ty - r.y) * d, y: p.y + (r.tx - r.x) * d };
    });
  fx.floorSolid
    .fillStyle(0x3a2412, 0.13 * shown)
    .fillPoints([...shadeEdge(-1), ...shadeEdge(1).reverse()], true);
  // Strip by strip, none over another, so what is behind shows evenly.
  const strip = (
    up: Pt[],
    down: Pt[],
    color: (turn: number) => number,
    alpha = 1,
  ) => {
    for (let i = 0; i < n; i++) {
      const { t } = spots[i];
      g.fillStyle(
        // Lit where it turns up to the sky, deeper where it turns away.
        color(0.5 + 0.5 * Math.cos(wave(t))),
        alpha * solidAt(t) * shown,
      ).fillPoints([up[i], up[i + 1], down[i + 1], down[i]], true);
    }
  };
  const top = edge(-1),
    low = edge(1),
    warm = edge(-0.45),
    shade = edge(0.35),
    ink = () => 0xa3521a;
  for (const [near, far, alpha] of [
    [LINE, LINE + SOFT / 2, 0.42],
    [LINE + SOFT / 2, LINE + SOFT, 0.2],
  ]) {
    strip(edge(-1, -far), edge(-1, -near), () => GOLD, alpha);
    strip(edge(1, near), edge(1, far), () => GOLD, alpha);
  }
  strip(edge(-1, -LINE), top, ink);
  strip(low, edge(1, LINE), ink);
  strip(top, warm, (turn) => mixColour(0xffc02e, YELLOW, turn));
  strip(warm, shade, (turn) => mixColour(0xffe88a, CREAM, turn));
  strip(shade, low, (turn) => mixColour(0xff9420, 0xffb52e, turn));
  // The last of a roll goes as it runs out: small, then nothing.
  const small = (left: number) => Math.min(1, left / 0.12);
  if (b < 1) roll(g, at(b), (4.5 + 4 * (1 - b)) * small(1 - b), now, shown);
  if (a > 0) roll(g, at(a), (4.5 + 3.5 * a) * small(a), -now, shown);
  // The suns ride its upper edge from Sunbara to the ally, rolling.
  const count = fx.lavish ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const t = (now / 1300 + (i + 0.5) / count) % 1,
      // Small where it comes and goes, also at an end that rolls up or out.
      big = last * smoothstep(0, 0.2, t - a) * (1 - smoothstep(-0.1, 0, t - b));
    if (big <= 0) continue;
    const p = at(t);
    littleSun(
      g,
      { x: p.x, y: p.y - HALF * widthAt(t) - 4 * big },
      5.5 * big,
      t * 14,
      shown,
    );
  }
  // One is its clasp: what it holds on to the flower with.
  const clasp = smoothstep(0.9, 1, b) * last;
  littleSun(g, at(b), 5 * clasp, now / 900, shown);
}

/** The part still rolled up: the end of a roll of ribbon. */
function roll(g: G, p: Pt, r: number, turn: number, alpha: number) {
  if (r < 0.5) return;
  g.fillStyle(INK, alpha).fillCircle(p.x, p.y, r + 1.4);
  g.fillStyle(YELLOW, alpha).fillCircle(p.x, p.y, r);
  g.lineStyle(1.5, ORANGE, alpha).strokePoints(
    Array.from({ length: 18 }, (_, i) => {
      const a = turn / 40 + i * 0.62,
        d = r * (1 - i / 18);
      return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
    }),
  );
}

/** A small sun: a face of light and eight rays, turned by `turn`. */
export function littleSun(g: G, p: Pt, r: number, turn: number, alpha: number) {
  if (r < 1 || alpha <= 0) return;
  const star = (d: number, dent: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = turn + (i * TAU) / 16,
        k = i % 2 ? dent : d;
      return { x: p.x + Math.cos(a) * k, y: p.y + Math.sin(a) * k };
    });
  g.fillStyle(INK, alpha).fillPoints(star(r * 1.75, r * 1.15), true);
  g.fillStyle(ORANGE, alpha).fillPoints(star(r * 1.48, r * 0.92), true);
  g.fillStyle(YELLOW, alpha).fillCircle(p.x, p.y, r * 0.92);
  g.fillStyle(CREAM, alpha).fillCircle(p.x - r * 0.2, p.y - r * 0.24, r * 0.5);
}

/** A sunflower lying on the floor: `open` 0 to 1, and `shown` as it goes. */
function sunflower(fx: Fx, at: Pt, open: number, turn: number, shown: number) {
  if (open <= 0.03 || shown <= 0) return;
  const g = fx.ground,
    petals = 13,
    point = (a: number, d: number): Pt => ({
      x: at.x + Math.cos(a) * d * open,
      y: at.y + Math.sin(a) * d * open * SQ,
    });
  g.fillStyle(0x3a2412, 0.24 * shown).fillEllipse(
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
      leaf(
        g,
        point(a, 10),
        point(a, long + 2.5),
        (half + 2) * open,
        INK,
        shown,
      );
      leaf(g, point(a, 10), point(a, long), half * open, color, shown);
    }
  for (const [d, color] of [
    [19, INK],
    [17, BROWN],
    [11, mixColour(BROWN, 0x000000, 0.3)],
  ])
    g.fillStyle(color, shown).fillEllipse(
      at.x,
      at.y,
      d * 2 * open,
      d * 2 * SQ * open,
      28,
    );
  g.fillStyle(ORANGE, 0.9 * shown);
  for (let i = 0; i < 12; i++) {
    const p = point(turn + i * 2.4, 3.6 * Math.sqrt(i + 1.5));
    g.fillCircle(p.x, p.y, 1.4 * open);
  }
  // Its warmth on the floor round it.
  fx.glow(at.x, at.y, 58 * open, GOLD, 0.22 * shown, true);
}

/** Linked to itself: the little suns roll round the flower instead. */
function sunsRound(fx: Fx, at: Pt, open: number, now: number, shown: number) {
  if (open <= 0.1) return;
  discArc(fx.ground, at.x, at.y, 58, 0, TAU, 3, ORANGE, 0.5 * open * shown);
  const suns = [0, 1, 2]
    .map((i) => now / 700 + (i * TAU) / 3)
    .sort((p, q) => Math.sin(p) - Math.sin(q));
  for (const a of suns) {
    const p = { x: at.x + Math.cos(a) * 58, y: at.y + Math.sin(a) * 58 * SQ };
    littleSun(fx.stand(p.y), { x: p.x, y: p.y - 8 }, 7.5 * open, a * 6, shown);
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
