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
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Crescent Bow (Inkpurr's feat): a slim crescent moon bigger than the
 * winner comes up behind out of a pool of ink, a great hook, its left horn
 * high and its right one low. Inkpurr, all ink, sits in its crook and holds
 * one of its Yard's paper lanterns on its tail; one more hangs from each
 * horn. The moon tips over in a bow and rocks back.
 *
 * Seconds: up at 0.6; lanterns lit at 0.6, 0.75 and 0.9; the bow 0.8–1.7;
 * it sinks back into the ink 2.3–2.8.
 */
const LENGTH = 3;

/** Moonlight: pale ivory at the rim, cool where the light ends. */
const IVORY = {
  ink: 0x3b2150,
  lit: 0xfffae6,
  base: 0xf8e6b4,
  cool: 0xa99bc8,
  crater: 0xdcc690,
};
const INKY = { line: 0x160d2b, base: 0x2c1a4d, lit: 0x5a3b8f, sheen: 0x9c7bff };

/** The moon round its own middle: its rim, and the round bite out of it. */
const R = 88;
const BITE = { r: 85, up: 27 };
/** Where the bite meets the rim, over the middle and to each side. */
const HORN = (() => {
  const up = (BITE.up ** 2 + R ** 2 - BITE.r ** 2) / (2 * BITE.up);
  return { up, side: Math.sqrt(R ** 2 - up ** 2) };
})();
/** Its middle when it is up, and how far it lies to one side at rest. */
const MIDDLE: Pt = { x: -16, y: -66 };
const LEAN = 0.44;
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
  LEAN -
  0.17 * Math.sin(Math.PI * smoothstep(0.8, 1.7, t)) +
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
  [0.2, 0.62, 3],
  [0.31, 0.5, 4.6],
  [0.78, 0.55, 3.6],
  [0.36, 0.8, 2.6],
  [0.71, 0.76, 2.4],
  [0.13, 0.55, 1.8],
];

function moon(pen: Pen, s: Stage, free: Place, plain: boolean) {
  const n = plain ? 22 : 36,
    /** The crescent, or `pad` more of it, running out to nothing at its tips. */
    crescent = (pad = 0) => {
      const edge = (r: number, up: number, way: number) =>
        arc(r, up, n).map((p, i) => {
          const more = way * pad * Math.sin((Math.PI * i) / n) ** 0.5;
          return s.at(
            free({
              x: p.x * (1 + more / r),
              y: p.y + ((p.y + up) * more) / r,
            }),
          );
        });
      return [...edge(BITE.r, BITE.up, -1), ...edge(R, 0, 1).reverse()];
    },
    /** Along the arc, `u` of the way from the bite to the rim. */
    along = (u: number, from = 0, to = 1, m = n) => {
      const rim = arc(R, 0, m, from, to),
        bite = arc(BITE.r, BITE.up, m, from, to);
      return rim.map((p, i) =>
        s.at(free({ x: mix(bite[i].x, p.x, u), y: mix(bite[i].y, p.y, u) })),
      );
    };
  // Its faint halo, thinning outward.
  for (const pad of plain ? [7] : [7, 3.5])
    pen.fill(crescent(pad), IVORY.base, 0.13);
  pen.solid(crescent(), IVORY.cool, IVORY.ink, 2.2 * s.u);
  // A ball lit from outside the bite: each step nearer the rim is lighter.
  const steps = plain ? 3 : 7;
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    pen.fill(
      [...along(0.42 * k), ...along(1).reverse()],
      mixColour(IVORY.cool, IVORY.base, Math.sqrt(k)),
    );
  }
  pen.fill([...along(0.74), ...along(0.95).reverse()], IVORY.lit);
  for (const [k, u, r] of plain ? CRATERS.slice(0, 3) : CRATERS) {
    // A dip: its near wall in soft shade, the far one catching the light.
    const [p] = along(u, k, k, 0),
      off = 0.22 * r * s.u;
    pen.spot({ x: p.x + off, y: p.y + off }, r * s.u, IVORY.lit);
    pen.spot(p, r * 0.94 * s.u, IVORY.crater);
    pen.spot({ x: p.x + off, y: p.y + off }, r * 0.62 * s.u, 0xe8d5a0);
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
  // In its crook, left of the winner, and upright.
  const seat = free(arc(BITE.r, BITE.up, 0, 0.39, 0.39)[0]),
    nod = 3.2 * Math.sin(Math.PI * smoothstep(0.85, 1.6, t)),
    sway = Math.sin(t * 3.4),
    size = 0.94,
    at = (p: Pt) =>
      s.at({ x: seat.x - 2 + p.x * size, y: seat.y + p.y * size }),
    face = (p: Pt) => at({ x: p.x * 0.96 - nod * 0.4, y: p.y + nod });
  const tail = limb(
    cat([
      [-9, -1],
      [-19, -3],
      [-28, 0],
      [-36, -10],
      [-34 + 2 * sway, -24],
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
        x: seat.x - 2 + (-34 + 2 * sway) * size,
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
  for (const r of plain ? [19] : [23, 18, 14])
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
/** One from the tip of each horn. */
function hung(g: G, s: Stage, free: Place, t: number, plain: boolean) {
  const tip = (side: number) =>
    free({ x: side * (HORN.side - 2), y: -HORN.up + 2 });
  lantern(
    g,
    s,
    t,
    { hook: tip(-1), string: 7, size: 0.78, lit: 0.6, seed: 1 },
    plain,
  );
  lantern(
    g,
    s,
    t,
    { hook: tip(1), string: 7, size: 0.86, lit: 0.9, seed: 3 },
    plain,
  );
}

/** Where the moon's light lies on the ink, from the pool's middle. */
const GLINTS = [
  [-44, 5],
  [42, 5],
  [-56, 9],
  [26, 10],
  [58, 8.5],
  [-20, 13],
];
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
          x: MIDDLE.x + Math.cos(b) * r * wave * open,
          y: SURFACE + dy + Math.sin(b) * r * wave * flat * 0.5 * open,
        });
      });
  g.fillStyle(INKY.line, a).fillPoints(blot(94, 0.8), true);
  g.fillStyle(INKY.base, a).fillPoints(blot(90, 0), true);
  if (!near) return;
  // The moon's light lies on it in broken lengths.
  const up = riseAt(t);
  g.lineStyle(1.7 * s.u, IVORY.base, 0.75 * a * up);
  for (let i = 0; i < GLINTS.length; i++) {
    const wide = mix(12, 26, hash(i + 4)) * open,
      x = MIDDLE.x + GLINTS[i][0] * open + 3 * Math.sin(t * 2.4 + i),
      y = SURFACE + GLINTS[i][1] * open,
      p = s.at({ x: x - wide / 2, y }),
      q = s.at({ x: x + wide / 2, y });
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
  reach: { w: 250, h: 208, feet: 0.65 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 8) * (1 - smoothstep(2.78, LENGTH, t));
    softPool(
      under,
      s,
      { x: 0, y: 4, w: 236, flat },
      INKY.lit,
      0.4 * a,
      plain ? 4 : 9,
    );
    pool(under, s, t, { flat, a, near: false });
    // Drawn over nothing, its near half would show as it fades.
    if (riseAt(t) <= 0.002) return;
    if (riseAt(t) > 0.02) {
      const free = moonSpace(t),
        pen = outOf(under, s.at({ x: 0, y: SURFACE + 3 }).y);
      // Its tip fades as the ink closes over it.
      const tip = faded(under, smoothstep(0.11, 0.26, riseAt(t)));
      moon(outOf(tip, s.at({ x: 0, y: SURFACE + 3 }).y), s, free, plain);
      drops(under, s, free, t, plain);
      inkpurr(under, pen, s, free, t, plain);
      hung(under, s, free, t, plain);
    }
    pool(under, s, t, { flat, a, near: true });
  },
};
