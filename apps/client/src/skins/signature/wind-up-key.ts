import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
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
import { aboveFloor, faded } from "./pens";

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
const SIZE = 0.84,
  ASIDE = 15;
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
const STEAM = { shade: 0xc3c9dd, lit: 0xffffff };
/** A cogwheel: its middle, its size without the teeth, how many teeth. */
interface Cog {
  x: number;
  y: number;
  r: number;
  teeth: number;
}
/** The big one the key winds, and the small one it drives, teeth in teeth. */
const BIG: Cog = { x: -36, y: -49, r: 42, teeth: 12 };
const SMALL: Cog = { x: -101, y: -25, r: 21, teeth: 6 };
/** How far a tooth stands out: the two cogs' middles are r + r + this apart. */
const TOOTH = 7;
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
/** How the key lies when wound: one loop up over the shoulder, one low. */
const REST = -0.7;
/** How far out of the floor it all stands, 0 to 1. */
const upAt = (t: number) =>
  easeOut(span(t, 0, 0.25)) * (1 - easeIn(span(t, 1.98, 2.45)));
/** How far under the floor it waits. */
const DEEP = 112;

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
    cog = ringOf(o, at, teeth * 4, (i) => (i % 4 < 2 ? r + TOOTH : r), turn),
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

/** One loop of the key: where it starts and ends along the key, half its width. */
const LOOP = { from: 5, to: 55, half: 22 };
/** The hole in it, as a share of the loop, about this far out. */
const HOLE = { share: 0.5, mid: 33 };
/** The round hub the two loops grow from, over the key's stem. */
const HUB = 11;
/** Where light comes from on the screen: the upper left. */
const LIGHT = { x: -0.6, y: -0.8 };

/** The key as a toy wears it on its back: two broad loops on a round hub. */
function key(g: G, s: Stage, at: (p: Pt) => Pt, turn: number, plain: boolean) {
  const c = Math.cos(turn),
    n = Math.sin(turn),
    // It turns a little flatter than a circle, as seen from above.
    p = (u: number, v: number) =>
      at({ x: BIG.x + u * c - v * n, y: BIG.y + (u * n + v * c) * 0.8 }),
    m = plain ? 18 : 30,
    // A loop, narrow at the hub and broad at its end, `share` of its size.
    loop = (way: number, share = 1) =>
      Array.from({ length: m }, (_, i) => {
        const a = (i / m) * TAU,
          u = mix(LOOP.from, LOOP.to, (1 - Math.cos(a)) / 2),
          v = LOOP.half * Math.sin(a) * Math.sin(a / 2) ** 0.6;
        return p(way * mix(HOLE.mid, u, share), v * share);
      }),
    hub = (r: number) =>
      Array.from({ length: m }, (_, i) =>
        p(Math.cos((i / m) * TAU) * r, Math.sin((i / m) * TAU) * r),
      ),
    // Its thickness shows underneath, whichever way it has turned.
    lower = (pts: Pt[]) =>
      pts.map((q) => ({ x: q.x + 2 * s.u, y: q.y + 4 * s.u })),
    // The part of a loop's band that faces the light, or turns from it.
    facing = (way: number, toLight: boolean) => {
      const outer = loop(way, 0.92),
        inner = loop(way, toLight ? 0.76 : 0.66),
        mid = p(way * HOLE.mid, 0),
        bright = outer.map(
          (q) => (q.x - mid.x) * LIGHT.x + (q.y - mid.y) * LIGHT.y,
        ),
        best = bright.indexOf(
          toLight ? Math.max(...bright) : Math.min(...bright),
        ),
        reach = Math.round(m * 0.2),
        part = (ring: Pt[]) =>
          Array.from(
            { length: reach * 2 + 1 },
            (_, i) => ring[(best - reach + i + m) % m],
          );
      return [...part(outer), ...part(inner).reverse()];
    };
  for (const pts of [loop(-1), loop(1), hub(HUB)])
    solidShape(g, lower(pts), STEEL.deep, STEEL.ink, 1.8 * s.u);
  for (const way of [-1, 1]) {
    solidShape(g, loop(way), STEEL.base, STEEL.ink, 1.8 * s.u);
    g.fillStyle(STEEL.shade).fillPoints(facing(way, false), true);
    g.fillStyle(STEEL.lit).fillPoints(facing(way, true), true);
    solidShape(g, loop(way, HOLE.share), BRASS.deep, STEEL.ink, 1.4 * s.u);
  }
  solidShape(g, hub(HUB), STEEL.shade, STEEL.ink, 1.8 * s.u);
  const mid = p(0, 0);
  g.fillStyle(STEEL.base).fillEllipse(
    mid.x - 0.8 * s.u,
    mid.y - 1.2 * s.u,
    HUB * 1.5 * s.u,
    HUB * 1.2 * s.u,
    16,
  );
  if (!plain)
    g.fillStyle(STEEL.lit).fillEllipse(
      mid.x - 2.4 * s.u,
      mid.y - 2.8 * s.u,
      HUB * 0.7 * s.u,
      HUB * 0.5 * s.u,
      12,
    );
}

/** The iron-shod plank the cogs turn in, over their lowest teeth. */
function stand(g: G, s: Stage, plain: boolean) {
  const at = (x: number, y: number) => s.at({ x, y: 7 - y }),
    box = (x0: number, x1: number, y0: number, y1: number) => [
      at(x0, y0),
      at(x1, y0),
      at(x1, y1),
      at(x0, y1),
    ];
  solidShape(g, box(-126, 94, 0, 11), COPPER.base, COPPER.ink, 1.7 * s.u);
  g.fillStyle(COPPER.lit).fillPoints(box(-126, 94, 8, 11), true);
  g.fillStyle(COPPER.shade).fillPoints(box(-126, 94, 0, 3), true);
  if (plain) return;
  for (const x of [-119, -69, -3, 40, 87]) {
    const p = at(x, 5.6);
    disc(g.fillStyle(COPPER.ink), p.x, p.y, 2 * s.u);
    disc(g.fillStyle(BRASS.lit), p.x, p.y - 0.3 * s.u, 1.1 * s.u);
  }
}

/** The pipe at the right end of the stand, its mouth outward. */
function pipe(g: G, s: Stage, puff: number, plain: boolean) {
  const fat = 1 + 0.14 * puff,
    at = (x: number, y: number) => s.at({ x, y: -y }),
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

/** One head of steam: when it leaves the pipe, where to, how big it grows. */
const PUFFS = Array.from({ length: 9 }, (_, i) => ({
  from: BLOWS + i * 0.075,
  lives: 0.75 + 0.35 * hash(i + 11),
  drift: 16 + 22 * hash(i),
  climb: 44 + 34 * hash(i + 3),
  size: mix(9, 14, hash(i + 7)),
}));

/** Steam: round heads that swell and part as they climb, and thin to nothing. */
function steam(g: G, s: Stage, t: number, plain: boolean) {
  const shown = plain ? PUFFS.filter((_, i) => i % 2 === 0) : PUFFS,
    heads = shown.flatMap((o) => {
      const k = span(t, o.from, o.from + o.lives);
      if (k <= 0 || k >= 1) return [];
      const e = easeOut(k);
      return [
        {
          ...s.at({ x: 106 + o.drift * e, y: -32 - o.climb * k ** 1.4 }),
          r: mix(3.5, o.size, e) * s.u,
          a: 1 - smoothstep(0.35, 1, k),
        },
      ];
    });
  for (const [tone, grow, rise] of [
    [STEAM.shade, 1.12, -0.06],
    [STEAM.lit, 0.94, 0.12],
  ])
    for (const h of heads) {
      g.fillStyle(tone, h.a * 0.85);
      disc(g, h.x - h.r * rise, h.y - h.r * rise, h.r * grow);
      if (!plain)
        disc(g, h.x + h.r * 0.75, h.y + h.r * (0.3 - rise), h.r * grow * 0.6);
    }
}

export const WIND_UP_KEY: DrawnEntrance = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 250, h: 145, feet: 0.566 },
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
      turn = REST + turnAt(t);
    if (up > 0.02) {
      // It rises out of the floor whole, and sinks back into it; the last of
      // it fades, so no lone tooth is left standing.
      const at = (p: Pt) => s.at({ x: p.x, y: p.y + (1 - up) * DEEP }),
        low: Stage = { ...s, at },
        pen =
          up < 1
            ? faded(
                aboveFloor(under, s.at({ x: 0, y: 8 }).y),
                smoothstep(0.1, 0.5, up),
              )
            : under;
      softPool(
        under,
        s,
        { x: -14, y: 7, w: 228, flat },
        BRASS.base,
        0.5 * up,
        plain ? 3 : 7,
      );
      contactShadow(under, s, { x: -14, y: 5, w: 178 }, up);
      wheel(pen, s, at, SMALL, meshed(turn), plain);
      wheel(pen, s, at, BIG, turn, plain);
      key(pen, s, at, turn, plain);
      const puff = Math.sin(Math.PI * span(t, BLOWS - 0.05, BLOWS + 0.3));
      pipe(pen, low, puff, plain);
      stand(pen, low, plain);
    }
    steam(under, s, t, plain);
  },
};
