import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  cutStar,
  disc,
  limb,
  outOf,
  roundOff,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Crescent Bow (Inkpurr's feat): a crescent moon bigger than the winner
 * comes up behind out of a pool of ink, lying on its back like a cradle, its
 * horns to both sides. Inkpurr, all ink, sits on its left arm and holds one
 * of its Yard's paper lanterns on its tail; two more hang from the other
 * horn. The moon tips over in a bow and rocks back.
 *
 * Seconds: up at 0.6; lanterns lit at 0.6, 0.75 and 0.9; the bow 0.8–1.7;
 * it sinks back into the ink 2.3–2.8.
 */
const LENGTH = 3;

const GOLD = {
  ink: 0x3b2150,
  base: 0xf6c64a,
  lit: 0xffeaa0,
  shade: 0xc98a35,
  deep: 0x9a5f38,
};
const INKY = { line: 0x160d2b, base: 0x2c1a4d, lit: 0x5a3b8f, sheen: 0x9c7bff };

/** The moon round its own middle: its rim, and the round bite out of it. */
const R = 90;
const BITE = { r: 78, up: 43 };
/** Where the bite meets the rim, over the middle and to each side. */
const HORN = (() => {
  const up = (BITE.up ** 2 + R ** 2 - BITE.r ** 2) / (2 * BITE.up);
  return { up, side: Math.sqrt(R ** 2 - up ** 2) };
})();
/** Its middle when it is up, and how far it lies to one side at rest. */
const MIDDLE: Pt = { x: 0, y: -70 };
const LEAN = -0.14;
/** The ink it stands in ends here: what is lower is still under it. */
const SURFACE = 3;

/** An arc of the moon, from its left horn to its right one, `n` steps. */
function arc(r: number, up: number, n: number, from = 0, to = 1): Pt[] {
  const a = Math.atan2(-(HORN.up - up), HORN.side),
    start = Math.PI - a,
    end = a;
  return Array.from({ length: n + 1 }, (_, i) => {
    const b = mix(start, end, mix(from, to, n ? i / n : 0));
    return { x: Math.cos(b) * r, y: -up + Math.sin(b) * r };
  });
}

/** How far up it is (0 to 1), and how it is turned. */
const riseAt = (t: number) =>
  easeOut(span(t, 0.1, 0.62)) * (1 - smoothstep(2.3, 2.8, t));
const turnAt = (t: number) =>
  LEAN +
  0.19 * Math.sin(Math.PI * smoothstep(0.8, 1.7, t)) +
  0.05 * Math.sin((t - 1.7) * 4) * smoothstep(1.7, 1.9, t);

/** From the moon's own space to the effect's, risen and turned. */
function moonSpace(t: number) {
  const turn = turnAt(t),
    c = Math.cos(turn),
    n = Math.sin(turn),
    y0 = mix(MIDDLE.y + 122, MIDDLE.y, riseAt(t));
  return (p: Pt): Pt => ({
    x: MIDDLE.x + p.x * c - p.y * n,
    y: y0 + p.x * n + p.y * c,
  });
}
type Place = (p: Pt) => Pt;

/** Craters: along the arc (0 left, 1 right), across it, and how big. */
const CRATERS = [
  [0.16, 0.45, 5],
  [0.27, 0.68, 3.4],
  [0.75, 0.5, 6],
  [0.84, 0.34, 3.2],
  [0.67, 0.76, 3.6],
  [0.9, 0.6, 2.4],
];

function moon(pen: Pen, s: Stage, free: Place, plain: boolean) {
  const at = (p: Pt) => s.at(free(p)),
    n = plain ? 22 : 36,
    /** Along the arc, `u(k)` of the way from the bite to the rim. */
    along = (u: (k: number) => number, from: number, to: number, m = n) => {
      const rim = arc(R, 0, m, from, to),
        bite = arc(BITE.r, BITE.up, m, from, to);
      return rim.map((p, i) => {
        const k = u(m ? i / m : 0);
        return at({ x: mix(bite[i].x, p.x, k), y: mix(bite[i].y, p.y, k) });
      });
    },
    /** A band between two of those lines, running out to nothing at its ends. */
    shade = (u: number, v: number, from: number, to: number, tone: number) => {
      const swell = (k: number) => Math.sin(Math.PI * k) ** 0.6,
        edge = v > 0.5 ? v : u,
        other = v > 0.5 ? u : v;
      pen.fill(
        [
          ...along(() => edge, from, to),
          ...along((k) => mix(edge, other, swell(k)), from, to).reverse(),
        ],
        tone,
      );
    };
  pen.solid(
    [...along(() => 0, 0, 1), ...along(() => 1, 0, 1).reverse()],
    GOLD.base,
    GOLD.ink,
    2.2 * s.u,
  );
  // Light from the upper left: the left arm's back is bright, and the inside
  // of the right one; what looks down or away lies in shade.
  shade(0.46, 1, 0.3, 1, GOLD.shade);
  shade(0.76, 1, 0.38, 0.97, GOLD.deep);
  shade(0, 0.3, 0.03, 0.45, GOLD.shade);
  shade(0.66, 0.96, 0.02, 0.36, GOLD.lit);
  shade(0.04, 0.3, 0.52, 0.98, GOLD.lit);
  for (const [k, u, r] of plain ? CRATERS.slice(0, 3) : CRATERS) {
    const [p] = along(() => u, k, k, 0);
    pen.spot(p, r * s.u, GOLD.deep);
    pen.spot({ x: p.x + 0.9 * s.u, y: p.y + s.u }, r * 0.88 * s.u, GOLD.lit);
    pen.spot(
      { x: p.x + 0.4 * s.u, y: p.y + 0.5 * s.u },
      r * 0.76 * s.u,
      GOLD.base,
    );
  }
}

const cat = (l: [number, number][]) => l.map(([x, y]) => ({ x, y }));
/** Inkpurr sitting, round its own seat: body, then its big round head. */
const BODY = cat([
  [-13, 3],
  [-16, -8],
  [-12, -20],
  [-2, -26],
  [9, -21],
  [15, -9],
  [14, 3],
  [0, 7],
]);
const HEAD = cat([
  [-17, -30],
  [-19, -40],
  [-18, -55],
  [-9, -46],
  [1, -48],
  [10, -47],
  [18, -56],
  [20, -41],
  [18, -31],
  [9, -23],
  [-7, -22],
]);

function inkpurr(
  g: G,
  pen: Pen,
  s: Stage,
  free: Place,
  t: number,
  plain: boolean,
) {
  // On the bite's slope, a quarter of the way along, and upright.
  const seat = free(arc(BITE.r, BITE.up, 0, 0.25, 0.25)[0]),
    nod = 3.2 * Math.sin(Math.PI * smoothstep(0.85, 1.6, t)),
    sway = Math.sin(t * 3.4),
    size = 0.94,
    at = (p: Pt) =>
      s.at({ x: seat.x - 2 + p.x * size, y: seat.y + p.y * size }),
    face = (p: Pt) => at({ x: p.x * 0.96 - nod * 0.4, y: p.y + nod });
  const tail = limb(
    cat([
      [-9, -1],
      [-22, -3],
      [-34, 0],
      [-43, -10],
      [-41 + 2 * sway, -24],
    ]),
    (k) => mix(5.6, 3.8, k) * Math.min(1, 0.5 + (1 - k) * 5),
    plain ? 7 : 11,
  );
  lantern(
    g,
    s,
    t,
    {
      // It hooks the string with the end of its tail.
      hook: {
        x: seat.x - 2 + (-41 + 2 * sway) * size,
        y: seat.y - 23 * size,
      },
      string: 8,
      size: 0.86,
      lit: 0.75,
      seed: 2,
    },
    plain,
  );
  pen.solid(tail.map(at), INKY.base, INKY.line, 1.8 * s.u);
  pen.solid(
    roundOff(BODY, plain ? 2 : 4).map(at),
    INKY.base,
    INKY.line,
    1.8 * s.u,
  );
  const head = (pts: Pt[]) => roundOff(pts, plain ? 2 : 3).map(face);
  pen.solid(head(HEAD), INKY.base, INKY.line, 1.8 * s.u);
  // Wet ink shines along the side the light comes from.
  pen.fill(
    head(
      cat([
        [-17, -40],
        [-16, -51],
        [-9, -44],
        [-1, -46],
        [-9, -41],
        [-12, -31],
      ]),
    ),
    INKY.lit,
  );
  if (!plain)
    pen.fill(
      roundOff(
        cat([
          [-14, -8],
          [-10, -18],
          [-6, -21],
          [-9, -10],
          [-9, 0],
        ]),
        2,
      ).map(at),
      INKY.lit,
    );
  // Its eyes, half shut and pleased, and the gem on its brow.
  const blink = 1 - 0.9 * Math.max(0, Math.sin(t * 2.1 + 0.6)) ** 24;
  for (const x of [-8.5, 9]) {
    const e = (dx: number, dy: number) =>
      face({ x: x + dx, y: -35.5 + dy * blink });
    pen.fill(
      [e(-5, -1.6), e(0, -3), e(5, -1.6), e(3, 2.8), e(-3, 2.8)],
      0xffd65b,
    );
    pen.fill(
      [e(-1.1, -2.6), e(1.1, -2.6), e(0.8, 2.4), e(-0.8, 2.4)],
      INKY.line,
    );
  }
  const brow = face({ x: 0.5, y: -42.5 });
  if (pen.seen(brow))
    cutStar(
      g,
      brow.x,
      brow.y,
      3.6 * s.u,
      { ink: INKY.line, lit: 0xffe9a0, shade: 0xe8a93a },
      1,
    );
}

interface Lantern {
  /** What it hangs from, in effect units, on how long a string. */
  hook: Pt;
  string: number;
  size: number;
  /** When it lights. */
  lit: number;
  seed: number;
}
function lantern(g: G, s: Stage, t: number, o: Lantern, plain: boolean) {
  const { hook, string, size: k } = o;
  if (hook.y + string + 22 * k > SURFACE + 8) return;
  // It hangs straight down and swings a little after the moon.
  const swing =
      0.3 * Math.sin((t - 0.3) * 5 + o.seed * 0.4) * Math.exp(-t * 0.7) +
      0.16 * Math.sin(Math.PI * 2 * span(t, 0.95, 1.9)),
    on = smoothstep(o.lit, o.lit + 0.22, t) * (1 - smoothstep(2.2, 2.6, t)),
    at = (x: number, y: number) =>
      s.at({
        x: hook.x + x * k + (string + y * k) * swing,
        y: Math.min(SURFACE, hook.y + string + y * k),
      }),
    top = s.at(hook),
    lid = at(0, -1);
  g.lineStyle(1.4 * s.u, INKY.line).lineBetween(top.x, top.y, lid.x, lid.y);
  const heart = at(0, 13);
  g.fillStyle(0xffb347, 0.13 * on);
  for (const r of plain ? [21] : [27, 21, 16])
    disc(g, heart.x, heart.y, r * k * s.u);
  // Paper on ribs: a round body, its lit middle showing through.
  const paper = (w: number, from: number, to: number) => {
    const n = plain ? 5 : 8,
      side = (way: number) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const q = i / n;
          return at(
            way * w * (0.55 + 0.45 * Math.sin(Math.PI * q) ** 0.7),
            mix(from, to, q),
          );
        });
    return [...side(-1), ...side(1).reverse()];
  };
  solidShape(
    g,
    paper(11, 2, 25),
    mixColour(0x8c3f3a, 0xff7b3d, on),
    INKY.line,
    1.7 * s.u,
  );
  g.fillStyle(mixColour(0xa85145, 0xffb454, on)).fillPoints(
    paper(7.6, 3, 24),
    true,
  );
  g.fillStyle(mixColour(0xb96352, 0xffeeb0, on)).fillPoints(
    paper(4, 6, 22),
    true,
  );
  if (!plain) {
    g.lineStyle(1 * s.u, 0x8a3526, 0.6);
    for (const y of [8.5, 13.5, 18.5]) {
      const a = at(-10, y),
        b = at(10, y),
        c = at(0, y + 1.6);
      g.strokePoints([a, c, b]);
    }
  }
  for (const [y, w] of [
    [0, 5.4],
    [24.5, 5],
  ]) {
    const box = [at(-w, y), at(w, y), at(w, y + 3), at(-w, y + 3)];
    solidShape(g, box, 0xd9a441, INKY.line, 1.2 * s.u);
  }
  const knot = at(0, 28),
    end = at(-swing * 8, 37);
  g.lineStyle(2.4 * s.u, 0xc93a2c).lineBetween(knot.x, knot.y, end.x, end.y);
}
/** The two on the right horn, one under the other. */
function hung(g: G, s: Stage, free: Place, t: number, plain: boolean) {
  const hook = free({ x: HORN.side - 1, y: -HORN.up + 2 });
  for (const o of [
    { string: 47, size: 0.8, lit: 0.9, seed: 3 },
    { string: 12, size: 1, lit: 0.6, seed: 1 },
  ])
    lantern(g, s, t, { hook, ...o }, plain);
}

/**
 * The pool: ink spreading over the floor, its edge in slow waves. Its near
 * half is drawn again over what stands in it.
 */
function pool(
  g: G,
  s: Stage,
  t: number,
  { flat, a, near }: { flat: number; a: number; near: boolean },
) {
  const open =
    easeOut(span(t, 0, 0.26)) * (1 - 0.8 * smoothstep(2.72, LENGTH, t));
  if (open <= 0) return;
  const n = 34,
    blot = (r: number, dy: number) =>
      Array.from({ length: n }, (_, i) => {
        const b = near ? (i / (n - 1)) * Math.PI : (i / n) * TAU,
          wave =
            1 +
            0.05 * Math.sin(b * 5 + t * 2) +
            0.04 * Math.sin(b * 3 - t * 1.6 + 1);
        return s.at({
          x: Math.cos(b) * r * wave * open,
          y: SURFACE + dy + Math.sin(b) * r * wave * flat * 0.62 * open,
        });
      });
  g.fillStyle(INKY.line, a).fillPoints(blot(104, 0.8), true);
  g.fillStyle(INKY.base, a).fillPoints(blot(100, 0), true);
  if (!near) return;
  // The moon's light lies on it in broken lengths.
  const up = riseAt(t);
  g.lineStyle(1.7 * s.u, GOLD.base, 0.75 * a * up);
  for (let i = 0; i < 6; i++) {
    const wide = mix(13, 30, hash(i + 4)) * open,
      x = [-48, 50, -66, 34, 66, -28][i] * open + 3 * Math.sin(t * 2.4 + i),
      p = s.at({
        x: x - wide / 2,
        y: SURFACE + [6, 7, 12, 13, 10, 17][i] * open,
      }),
      q = s.at({
        x: x + wide / 2,
        y: SURFACE + [6, 7, 12, 13, 10, 17][i] * open,
      });
    g.lineBetween(p.x, p.y, q.x, q.y);
  }
}

/** Drops of ink shaken off the moon as it comes up, back into the pool. */
function drops(g: G, s: Stage, free: Place, t: number, plain: boolean) {
  g.fillStyle(INKY.base);
  for (let i = 0; i < (plain ? 5 : 10); i++) {
    const at = 0.16 + 0.055 * i,
      k = span(t, at, at + 0.42);
    if (k <= 0 || k >= 1) continue;
    const side = i % 2 ? 1 : -1,
      from = free(arc(R + 3, 0, 0, 0.5 + side * mix(0.24, 0.42, hash(i)))[0]),
      y = from.y - 16 * k + (SURFACE + 16 - from.y) * k * k;
    if (y > SURFACE) continue;
    const p = s.at({ x: from.x + side * 11 * k, y }),
      r = mix(1.8, 3.4, hash(i + 6)) * Math.min(1, k * 5) * s.u;
    g.fillEllipse(p.x, p.y, r * 1.8, r * 2.5, 11);
  }
}

export const CRESCENT_BOW: DrawnVictory = {
  length: LENGTH,
  still: 1,
  reach: { w: 250, h: 184, feet: 0.6 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 8) * (1 - smoothstep(2.7, LENGTH, t));
    softPool(
      under,
      s,
      { x: 0, y: 4, w: 236, flat },
      INKY.lit,
      0.4 * a,
      plain ? 4 : 9,
    );
    pool(under, s, t, { flat, a, near: false });
    if (riseAt(t) > 0.02) {
      const free = moonSpace(t),
        pen = outOf(under, s.at({ x: 0, y: SURFACE + 3 }).y);
      moon(pen, s, free, plain);
      drops(under, s, free, t, plain);
      inkpurr(under, pen, s, free, t, plain);
      hung(under, s, free, t, plain);
    }
    pool(under, s, t, { flat, a, near: true });
  },
};
