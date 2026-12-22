import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  billow,
  contactShadow,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Wind-up: a little brass machine stands behind the fighter: a big cog with
 * a steel key in it, as on a toy, and a small one it drives. The key turns
 * click by click, three times; on the third the pipe blows a cloud of steam.
 * It spins back and sinks away.
 *
 * Seconds: up at 0.25, clicks at 0.35, 0.65 and 0.95, steam 0.95–1.7, the
 * key unwinds 1.5–1.95, all down in the floor by 2.45.
 */
const LENGTH = 2.5;
/** Its size, and how far to the fighter's left it stands. */
const SIZE = 0.8,
  ASIDE = 22;
const CLICKS = [0.35, 0.65, 0.95];
const BLOWS = 0.95;

const BRASS = {
  ink: 0x4d2a0a,
  deep: 0x94581a,
  shade: 0xc08428,
  base: 0xe9b040,
  lit: 0xffe9a3,
};
/** The key is steel, to stand out from the brass behind it. */
const STEEL = {
  ink: 0x2b3350,
  deep: 0x6d7a9c,
  shade: 0xa3b0cb,
  base: 0xdde5f1,
  lit: 0xffffff,
};
const COPPER = {
  ink: 0x4a1f12,
  base: 0xc8683c,
  lit: 0xf7aa78,
  shade: 0x8b3f25,
};
const STEAM = { ink: 0x8d93ab, shade: 0xcfd4e4, lit: 0xffffff };
/** A cogwheel: its middle, its size without the teeth, how many teeth. */
interface Cog {
  x: number;
  y: number;
  r: number;
  teeth: number;
}
/** The big one the key winds, and the small one it drives, teeth in teeth. */
const BIG: Cog = { x: -46, y: -60, r: 50, teeth: 12 };
const SMALL: Cog = { x: 38, y: -37, r: 26, teeth: 6 };
/** The small one's turn for the big one's: twice as far, the other way. */
const meshed = (turn: number) => {
  const toward = Math.atan2(SMALL.y - BIG.y, SMALL.x - BIG.x),
    // In a cog's outline a tooth's middle is at half a step, a gap's at 2.5.
    gap = toward - (2.5 / (BIG.teeth * 4)) * TAU,
    tooth = toward + Math.PI - (0.5 / (SMALL.teeth * 4)) * TAU;
  return tooth - (turn - gap) * (BIG.teeth / SMALL.teeth);
};

/** How far the key has turned: a sixth of a turn a click, with a kick back. */
function turnAt(t: number) {
  const wound = CLICKS.reduce((a, c) => {
      const k = span(t, c, c + 0.2);
      return (
        a +
        easeOut(Math.min(1, k * 1.5)) +
        0.13 * Math.sin(k * Math.PI * 2) * (1 - k)
      );
    }, 0),
    loose = easeIn(span(t, 1.5, 1.95));
  return (wound * Math.PI) / 3 - loose * 2.5 * Math.PI;
}
/** How the key lies when wound: one ring up over the shoulder, one low. */
const REST = -0.7;
const upAt = (t: number) => {
  const k = span(t, 0, 0.25);
  return (
    (easeOut(k) + 0.07 * Math.sin(k * Math.PI * 2) * (1 - k)) *
    (1 - easeIn(span(t, 1.98, 2.45)))
  );
};

/** A ring of points round a cog's middle. */
const ringOf = (
  o: Cog,
  at: (p: Pt) => Pt,
  n: number,
  r: (i: number) => number,
  turn = 0,
) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + turn;
    return at({ x: o.x + Math.cos(a) * r(i), y: o.y + Math.sin(a) * r(i) });
  });

function wheel(
  g: G,
  s: Stage,
  at: (p: Pt) => Pt,
  o: Cog,
  turn: number,
  plain: boolean,
) {
  const { r, teeth } = o,
    cog = ringOf(o, at, teeth * 4, (i) => (i % 4 < 2 ? r + 9 : r), turn),
    // Its thickness: the same wheel a little lower and to the right, darker.
    back = cog.map((p) => ({ x: p.x + 3.4 * s.u, y: p.y + 2.6 * s.u })),
    n = plain ? 18 : 32,
    wide = r / BIG.r;
  solidShape(g, back, BRASS.deep, BRASS.ink, 1.9 * s.u);
  solidShape(g, cog, BRASS.base, BRASS.ink, 1.9 * s.u);
  // Light along the upper left of its rim.
  const arc = (r0: number, r1: number, a0: number, a1: number) => {
    const m = plain ? 8 : 14,
      side = (q: number) =>
        Array.from({ length: m + 1 }, (_, i) => {
          const a = mix(a0, a1, i / m);
          return at({ x: o.x + Math.cos(a) * q, y: o.y + Math.sin(a) * q });
        });
    return [...side(r0), ...side(r1).reverse()];
  };
  g.fillStyle(BRASS.lit).fillPoints(
    arc(r * 0.86, r * 0.96, Math.PI * 0.95, Math.PI * 1.75),
    true,
  );
  g.fillStyle(BRASS.shade).fillPoints(
    arc(r * 0.8, r * 0.98, -0.1, Math.PI * 0.7),
    true,
  );
  // Sunk inside, with five spokes.
  g.fillStyle(BRASS.ink).fillPoints(
    ringOf(o, at, n, () => r * 0.77),
    true,
  );
  g.fillStyle(0x6b3d14).fillPoints(
    ringOf(o, at, n, () => r * 0.72),
    true,
  );
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + turn,
      p = (q: number, w: number) =>
        at({
          x: o.x + Math.cos(a) * q - Math.sin(a) * w * wide,
          y: o.y + Math.sin(a) * q + Math.cos(a) * w * wide,
        });
    solidShape(
      g,
      [p(r * 0.15, -5), p(r * 0.75, -3.6), p(r * 0.75, 3.6), p(r * 0.15, 5)],
      BRASS.base,
      BRASS.ink,
      1.2 * s.u,
    );
    if (!plain)
      g.fillStyle(BRASS.lit).fillPoints(
        [p(r * 0.2, -4), p(r * 0.74, -2.8), p(r * 0.74, -1), p(r * 0.2, -1.4)],
        true,
      );
  }
  if (!plain)
    for (let i = 0; i < 6; i++) {
      const c = ringOf(o, at, 6, () => r * 0.88, turn + 0.26)[i];
      g.fillStyle(BRASS.ink);
      disc(g, c.x, c.y, 2.5 * s.u);
      g.fillStyle(BRASS.lit);
      disc(g, c.x - 0.4 * s.u, c.y - 0.5 * s.u, 1.4 * s.u);
    }
}

/** The key's two rings: how far out their middles are, their size, the hole. */
const RING = { out: 54, r: 21, hole: 11.5 };

/** The key as a toy wears it on its back: a stem and two broad rings. */
function key(g: G, s: Stage, at: (p: Pt) => Pt, turn: number, plain: boolean) {
  const c = Math.cos(turn),
    n = Math.sin(turn),
    // It turns a little flatter than a circle, as seen from above.
    p = (u: number, v: number) =>
      at({ x: BIG.x + u * c - v * n, y: BIG.y + (u * n + v * c) * 0.8 }),
    m = plain ? 16 : 26,
    round = (way: number, r: number) =>
      Array.from({ length: m }, (_, i) => {
        const a = (i / m) * TAU;
        return p(way * RING.out + Math.cos(a) * r, Math.sin(a) * r);
      }),
    // Its thickness shows underneath, whichever way it has turned.
    lower = (pts: Pt[]) =>
      pts.map((q) => ({ x: q.x + 2 * s.u, y: q.y + 4 * s.u })),
    bar = [p(-40, -7), p(40, -7), p(40, 7), p(-40, 7)];
  for (const pts of [bar, round(-1, RING.r), round(1, RING.r)])
    solidShape(g, lower(pts), STEEL.deep, STEEL.ink, 1.8 * s.u);
  solidShape(g, bar, STEEL.base, STEEL.ink, 1.8 * s.u);
  for (const way of [-1, 1]) {
    const mid = way * RING.out;
    solidShape(g, round(way, RING.r), STEEL.base, STEEL.ink, 1.8 * s.u);
    // Light on its upper left, shade at its lower right.
    const arc = (r0: number, r1: number, a0: number, a1: number) => {
      const steps = plain ? 6 : 11,
        side = (r: number) =>
          Array.from({ length: steps + 1 }, (_, i) => {
            const a = mix(a0, a1, i / steps);
            return at({
              x: BIG.x + mid * c + Math.cos(a) * r,
              y: BIG.y + mid * n * 0.8 + Math.sin(a) * r * 0.8,
            });
          });
      return [...side(r0), ...side(r1).reverse()];
    };
    g.fillStyle(STEEL.shade).fillPoints(arc(13.5, 19, -0.3, 2), true);
    g.fillStyle(STEEL.lit).fillPoints(arc(16, 19, 3, 5.2), true);
    solidShape(g, round(way, RING.hole), BRASS.shade, STEEL.ink, 1.3 * s.u);
    if (!plain)
      g.fillStyle(BRASS.deep).fillPoints(arc(6.5, 10.5, 3, 5.6), true);
  }
}

/** The iron-shod plank the cogs turn in, over their lowest teeth. */
function stand(g: G, s: Stage, up: number, plain: boolean) {
  const at = (x: number, y: number) => s.at({ x, y: 7 - y * up }),
    box = (x0: number, x1: number, y0: number, y1: number) => [
      at(x0, y0),
      at(x1, y0),
      at(x1, y1),
      at(x0, y1),
    ];
  solidShape(g, box(-86, 96, 0, 11), COPPER.base, COPPER.ink, 1.7 * s.u);
  g.fillStyle(COPPER.lit).fillPoints(box(-86, 96, 8, 11), true);
  g.fillStyle(COPPER.shade).fillPoints(box(-86, 96, 0, 3), true);
  if (plain) return;
  for (const x of [-79, -46, 38, 89]) {
    const p = at(x, 5.6);
    disc(g.fillStyle(COPPER.ink), p.x, p.y, 2 * s.u);
    disc(g.fillStyle(BRASS.lit), p.x, p.y - 0.3 * s.u, 1.1 * s.u);
  }
}

/** The pipe at the right end of the stand, its mouth outward. */
function pipe(g: G, s: Stage, up: number, puff: number, plain: boolean) {
  const fat = 1 + 0.14 * puff,
    at = (x: number, y: number) => s.at({ x, y: -y * up }),
    line = [at(83, 2), at(83, 22), at(89, 31), at(101, 32)],
    n = plain ? 8 : 14,
    end = (y: number) => 32 + y * fat;
  solidShape(
    g,
    limb(line, () => 6.4 * s.u * fat, n),
    COPPER.base,
    COPPER.ink,
    1.7 * s.u,
  );
  g.fillStyle(COPPER.lit).fillPoints(
    limb(
      line.map((p) => ({ x: p.x - 2 * s.u, y: p.y - 2.2 * s.u })),
      () => 1.5 * s.u,
      n,
    ),
    true,
  );
  const mouth = [
    at(98, end(9)),
    at(105, end(9)),
    at(105, end(-9)),
    at(98, end(-9)),
  ];
  solidShape(g, mouth, BRASS.base, COPPER.ink, 1.5 * s.u);
  g.fillStyle(BRASS.lit).fillPoints(
    [mouth[0], mouth[1], at(105, 36), at(98, 36)],
    true,
  );
}

/** Steam from its mouth: heads of cloud that swell as they roll up. */
function steam(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 5 : 8;
  for (const [tone, grow, lift] of [
    [STEAM.ink, 0.09, 0],
    [STEAM.shade, 0, 0],
    [STEAM.lit, -0.32, 0.22],
  ])
    for (let i = 0; i < n; i++) {
      const from = BLOWS + i * 0.085,
        k = span(t, from, from + 0.75);
      if (k <= 0 || k >= 1) continue;
      const e = easeOut(k),
        // They shrink away rather than turn see-through.
        r = mix(5, 17, e) * (1 - smoothstep(0.6, 1, k));
      if (r < 0.8) continue;
      const c = {
          x: 108 + 8 * e + 5 * (hash(i) - 0.5),
          y: -32 - 62 * k ** 1.3 * (0.75 + 0.35 * hash(i + 3)),
        },
        size = r * (1 + grow);
      g.fillStyle(tone).fillPoints(
        billow(size * 0.86, size * 0.8, i + 2, {
          n: plain ? 16 : 26,
          puffs: 4,
          roll: k * 2,
        }).map((p) =>
          s.at({ x: c.x + p.x - r * lift * 0.5, y: c.y + p.y - r * lift }),
        ),
        true,
      );
    }
}

export const WIND_UP_KEY: DrawnEntrance = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 250, h: 142, feet: 0.57 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    _front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x - ASIDE * sc, y, sc, SIZE),
      up = upAt(t),
      there = Math.min(1, up),
      turn = REST + turnAt(t);
    if (up > 0.02) {
      // It grows up from the floor it stands on.
      const at = (p: Pt) => s.at({ x: p.x, y: p.y * up });
      softPool(
        under,
        s,
        { x: 5, y: 7, w: 214, flat },
        BRASS.base,
        0.5 * there,
        plain ? 3 : 7,
      );
      contactShadow(under, s, { x: 5, y: 7, w: 146 }, there);
      wheel(under, s, at, SMALL, meshed(turn), plain);
      wheel(under, s, at, BIG, turn, plain);
      key(under, s, at, turn, plain);
      const puff = Math.sin(Math.PI * span(t, BLOWS - 0.05, BLOWS + 0.3));
      pipe(under, s, there, puff, plain);
      stand(under, s, there, plain);
    }
    steam(under, s, t, plain);
  },
};
