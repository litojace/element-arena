import { BATTLE_GROUND_FLAT } from "../../ground";
import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, life, mix, span } from "../fx-timing";
import {
  cutStar,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Tidal Voyage finale (a season's finale): a whale made of the season's
 * stars leaps out of a pool of sea on one side of the winner, over behind
 * them and back into it on the other, then comes up once more and blows a
 * fountain of stars.
 *
 * Seconds: stars fall in 0–0.4, the leap 0.2–1.12 (highest at 0.65), up
 * again from 1.35, all of it fades 2.4–3.
 */
const LENGTH = 3;
const LEAP = [0.2, 1.12] as const;
/** The whole scene's size: a season's piece keeps within 240 units. */
const SIZE = 0.84;

const INK = 0x0b1f45,
  BODY = 0x2466bd,
  BACK = 0x3f8fe0,
  SHINE = 0x9bdcff,
  UNDER = 0x164488,
  BELLY = 0xe4f8ff,
  BELLY_SHADE = 0x9ccbe8;
const SEA = { rim: 0x0f3f78, shallow: 0x2f8fd0, deep: 0x123f86 };
const FOAM = 0xf2fdff;
const STAR = { ink: 0x5a3a10, lit: 0xfffbe0, shade: 0xffd25e };

/** The leap's line: out of the water on the left, over, and in on the right. */
const FROM = -98,
  TO = 98,
  TOP = 118;
const LEAP_STEPS = 48;
/** Points at even steps of its length, so the whale keeps its shape. */
const LINE = (() => {
  const fine = Array.from({ length: 481 }, (_, i): Pt => {
    const p = i / 480;
    return { x: mix(FROM, TO, p), y: -TOP * 4 * p * (1 - p) };
  });
  const far = [0];
  for (let i = 1; i < fine.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y),
    );
  const length = far[far.length - 1];
  let j = 0;
  const points = Array.from({ length: LEAP_STEPS + 1 }, (_, i) => {
    while (j < fine.length - 1 && far[j] < (length * i) / LEAP_STEPS) j++;
    return fine[j];
  });
  return { points, length };
})();
const onLine = (p: number): Pt => {
  const k = p * LEAP_STEPS,
    i = Math.max(0, Math.min(LEAP_STEPS - 1, Math.floor(k))),
    a = LINE.points[i],
    b = LINE.points[i + 1];
  return { x: mix(a.x, b.x, k - i), y: mix(a.y, b.y, k - i) };
};
/** The whale's length, as a share of the leap; its half width along it. */
const LONG = 134 / LINE.length;
const GIRTH = 27;
const girth = (s: number) =>
  s < 0.3
    ? GIRTH * Math.sqrt(1 - ((0.3 - s) / 0.3) ** 2 * 0.995)
    : 3.5 + (GIRTH - 3.5) * (1 - (s - 0.3) / 0.7) ** 1.25;

/** One cut through the body, `s` of the way from nose to tail. */
interface Slice {
  s: number;
  mid: Pt;
  /** Out through its back, and on toward its nose. */
  up: Pt;
  on: Pt;
}
/** What is under the water's surface isn't seen: cut off level with it. */
const dry = (p: Pt): Pt => ({ x: p.x, y: Math.min(0, p.y) });
/** A point of a slice: `k` half widths toward the back (−1: the belly). */
const off = (q: Slice, k: number): Pt => {
  const w = girth(q.s) * k * (k > 0 ? 0.95 : 1);
  return dry({ x: q.mid.x + q.up.x * w, y: q.mid.y + q.up.y * w });
};
/** The body with its nose at `head` along the leap: what is out of the sea. */
function bodyAt(head: number): Slice[] {
  const out: Slice[] = [];
  for (let i = 0; i <= 26; i++) {
    const s = i / 26,
      p = head - s * LONG;
    if (p < 0 || p > 1) continue;
    const a = onLine(Math.min(1, p + 0.01)),
      b = onLine(Math.max(0, p - 0.01)),
      l = Math.hypot(a.x - b.x, a.y - b.y),
      on = { x: (a.x - b.x) / l, y: (a.y - b.y) / l };
    out.push({ s, mid: onLine(p), on, up: { x: on.y, y: -on.x } });
  }
  return out;
}

/** Points of an ellipse round the feet. */
const round = (s: Stage, rx: number, ry: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * TAU;
    return s.at({ x: Math.cos(a) * rx, y: Math.sin(a) * ry });
  });
/** The pool: a wavy lip of foam, shallow water, deep water, moving light. */
function sea(
  g: G,
  s: Stage,
  t: number,
  flat: number,
  alpha: number,
  plain: boolean,
) {
  if (alpha <= 0) return;
  const f = flat * 0.62,
    n = plain ? 36 : 64,
    /** The water's edge, breathing: `r` out, moved down by `dy`. */
    edge = (r: number, dy: number) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU,
          w =
            r +
            2.6 * Math.sin(a * 7 + t * 2.4) +
            1.6 * Math.sin(a * 11 - t * 3);
        return s.at({ x: Math.cos(a) * w, y: Math.sin(a) * w * f + dy });
      });
  g.fillStyle(INK, 0.28 * alpha).fillPoints(edge(141, 4), true);
  g.fillStyle(FOAM, alpha).fillPoints(edge(140, 0), true);
  g.fillStyle(SEA.rim, alpha).fillPoints(edge(133, 1), true);
  g.fillStyle(SEA.shallow, alpha).fillPoints(edge(130, 3), true);
  g.fillStyle(SEA.deep, 0.75 * alpha).fillPoints(edge(104, 4), true);
  // The winner stands on it: their shadow, and a ripple round their feet.
  g.fillStyle(INK, 0.45 * alpha).fillPoints(round(s, 30, 30 * f), true);
  const ripple = (t * 0.7) % 1,
    swell = (1 - ripple) * Math.min(1, ripple * 5);
  g.lineStyle(2 * s.u, FOAM, 0.8 * alpha * swell).strokePoints(
    round(s, 30 + 26 * ripple, (30 + 26 * ripple) * f),
    true,
  );
  // Light on the swell: short curved crests, each with its dark trough.
  for (let i = 0; i < 9; i += plain ? 2 : 1) {
    const a = hash(i) * TAU,
      r = 104 * Math.sqrt(0.15 + 0.85 * hash(i + 20)),
      w = 9 + 9 * hash(i + 4),
      cx = Math.cos(a) * r + Math.sin(t * 2.4 + i) * 5,
      cy = Math.sin(a) * r * f + 2,
      crest = (dy: number) =>
        [-1, -0.5, 0, 0.5, 1].map((k) =>
          s.at({ x: cx + k * w, y: cy + dy - 2.4 * (1 - k * k) }),
        );
    g.lineStyle(1.8 * s.u, SEA.rim, 0.6 * alpha).strokePoints(crest(2));
    g.lineStyle(1.8 * s.u, i % 3 ? SHINE : FOAM, 0.9 * alpha).strokePoints(
      crest(0),
    );
  }
}

/** The season's stars fall into the water where the whale will come up. */
function starfall(g: G, s: Stage, t: number) {
  for (let i = 0; i < 5; i++) {
    const k = span(t, i * 0.045, i * 0.045 + 0.2);
    if (k <= 0 || k >= 1) continue;
    const a = Math.min(1, k * 4),
      h = 104 * (1 - k * k),
      p = s.at({ x: FROM + 8 + (i - 2) * 13 - h * 0.22, y: -h });
    g.fillStyle(SHINE, 0.7 * a).fillTriangle(
      p.x - 4 * s.u,
      p.y + 1 * s.u,
      p.x + 3 * s.u,
      p.y - 3 * s.u,
      p.x - 7 * s.u,
      p.y - 32 * s.u,
    );
    cutStar(g, p.x, p.y, 9 * s.u, STAR, a);
  }
}

/** The tail's flukes: two swept lobes with a notch, the far one in shade. */
function flukes(g: G, s: Stage, tail: Slice, t: number, alpha: number) {
  const beat = Math.sin(t * 9) * 5,
    at = (along: number, across: number) =>
      s.at(
        dry({
          x: tail.mid.x - tail.on.x * along + tail.up.x * across,
          y: tail.mid.y - tail.on.y * along + tail.up.y * across,
        }),
      ),
    lobe = (k: number) =>
      [
        [-6, 3],
        [6, 5],
        [12, 14],
        [21, 26],
        [25, 27],
        [24, 16],
        [19, 6],
        [17, 0],
        [-5, 0],
      ].map(([a, b]) => at(a, b * k + (b > 10 ? beat : 0)));
  const near = lobe(1),
    far = lobe(-0.9);
  g.lineStyle(5 * s.u, INK, alpha)
    .strokePoints(near, true)
    .strokePoints(far, true);
  g.fillStyle(UNDER, alpha).fillPoints(far, true);
  g.fillStyle(BACK, alpha).fillPoints(near, true);
  g.lineStyle(1.6 * s.u, SHINE, alpha).strokePoints(near.slice(1, 5));
}

/** The near flipper, folded while it is close to the water. */
function flipper(g: G, s: Stage, arm: Slice, t: number, alpha: number) {
  const clear = span(-arm.mid.y, 14, 48),
    flap = 5 * Math.sin(t * 8),
    at = (along: number, across: number) => {
      const a = along * clear,
        b = 7 + (across - 7) * clear;
      return s.at(
        dry({
          x: arm.mid.x - arm.on.x * a - arm.up.x * b,
          y: arm.mid.y - arm.on.y * a - arm.up.y * b,
        }),
      );
    };
  const fin = [
    at(-7, 7),
    at(6, 6),
    at(18, 16 + flap * 0.5),
    at(31, 28 + flap),
    at(33, 33 + flap),
    at(26, 34 + flap),
    at(10, 27 + flap * 0.5),
    at(-2, 18),
  ];
  solidShape(g, fin, BODY, INK, 2.1 * s.u, alpha);
  g.fillStyle(UNDER, alpha).fillPoints([fin[0], ...fin.slice(4)], true);
  g.lineStyle(1.6 * s.u, SHINE, alpha).strokePoints(fin.slice(1, 4));
}

/** The whale: lit along its back, dark low on its side, a grooved belly. */
function whale(
  g: G,
  s: Stage,
  head: number,
  t: number,
  alpha: number,
  plain: boolean,
) {
  const body = bodyAt(head);
  if (body.length < 2) return;
  const line = (k: number, of = body) => of.map((q) => s.at(off(q, k))),
    strip = (a: number, b: number, of = body) => [
      ...line(a, of),
      ...line(b, of).reverse(),
    ],
    near = (at: number) =>
      body.find((q) => q.s >= at && q.s < at + 0.05) as Slice | undefined;
  const tail = body[body.length - 1];
  if (tail.s === 1) flukes(g, s, tail, t, alpha);
  if (body[0].s === 0) {
    const nose = s.at(body[0].mid);
    g.fillStyle(INK, alpha).fillCircle(nose.x, nose.y, 3.4 * s.u);
  }
  solidShape(g, strip(1, -1), BODY, INK, 2.7 * s.u, alpha);
  g.fillStyle(BACK, alpha).fillPoints(strip(1, 0.42), true);
  g.fillStyle(UNDER, 0.8 * alpha).fillPoints(strip(-0.42, -1), true);
  const back = body.filter((q) => q.s > 0.08 && q.s < 0.8);
  if (back.length > 1)
    g.fillStyle(SHINE, 0.85 * alpha).fillPoints(strip(0.88, 0.74, back), true);
  // The belly from chin to middle, its own shade below, grooves along it.
  const chest = body.filter((q) => q.s < 0.64);
  if (chest.length > 2) {
    const low = (k: number) =>
      chest.map((q) => s.at(off(q, -mix(1, k, Math.min(1, (0.64 - q.s) * 3)))));
    g.fillStyle(BELLY, alpha).fillPoints(
      [...low(1), ...low(0.3).reverse()],
      true,
    );
    g.fillStyle(BELLY_SHADE, alpha).fillPoints(
      [...low(1), ...low(0.8).reverse()],
      true,
    );
    for (const k of [0.46, 0.6, 0.74])
      g.lineStyle(1.2 * s.u, BELLY_SHADE, alpha).strokePoints(low(k));
    g.lineStyle(1.8 * s.u, INK, 0.75 * alpha).strokePoints(
      low(0.3).slice(0, 6),
    );
  }
  const eye = near(0.2);
  if (eye) {
    const e = s.at(off(eye, -0.06));
    g.fillStyle(SHINE, alpha).fillCircle(e.x, e.y, 5.4 * s.u);
    g.fillStyle(INK, alpha).fillCircle(e.x, e.y, 3.9 * s.u);
    g.fillStyle(0xffffff, alpha).fillCircle(
      e.x + 1.2 * s.u,
      e.y - 1.4 * s.u,
      1.5 * s.u,
    );
  }
  // The constellation it is made of, along its side, small stars round it.
  const joints = [0.06, 0.24, 0.42, 0.6, 0.78, 0.94]
    .map((at, i) => ({ q: near(at), k: i % 2 ? 0.62 : 0.12 }))
    .flatMap(({ q, k }) => (q ? [s.at(off(q, k))] : []));
  // None is out of the water yet as its nose breaks the surface.
  if (joints.length > 1)
    g.lineStyle(1.5 * s.u, STAR.shade, 0.9 * alpha).strokePoints(joints);
  for (const [i, q] of body.entries())
    if (!plain && i % 3 === 1 && q.s > 0.25) {
      const p = s.at(off(q, mix(-0.2, 0.75, hash(i))));
      g.fillStyle(FOAM, 0.85 * alpha).fillCircle(p.x, p.y, 1.1 * s.u);
    }
  joints.forEach((p, i) =>
    cutStar(g, p.x, p.y, (6.6 + Math.sin(t * 6 + i)) * s.u, STAR, alpha),
  );
  const arm = near(0.36);
  if (arm) flipper(g, s, arm, t, alpha);
}

/** Foam on the water round where it crosses at `x`, opening out. */
function foamRing(
  g: G,
  s: Stage,
  x: number,
  t: number,
  [from, to]: readonly [number, number],
  flat: number,
) {
  const a = life(t, from - 0.04, from + 0.1, to, to + 0.45);
  if (a <= 0) return;
  const wide = mix(26, 44, easeOut(span(t, from, to + 0.45)));
  g.lineStyle(3.2 * s.u, FOAM, 0.95 * a).strokePoints(
    Array.from({ length: 41 }, (_, i) => {
      const turn = (i / 40) * TAU,
        r = wide + 1.6 * Math.sin(turn * 5 + t * 6);
      return s.at({
        x: x + Math.cos(turn) * r,
        y: Math.sin(turn) * r * flat * 0.62 + 2,
      });
    }),
    true,
  );
}
/**
 * Where it crosses the water at `x`: a crown of water thrown up round it.
 * Its far half (behind the whale) is dark inside, its near half lit, with
 * drops off its lip.
 */
function splash(
  g: G,
  s: Stage,
  x: number,
  t: number,
  [from, to]: readonly [number, number],
  flat: number,
  near: boolean,
  drops: boolean,
) {
  const f = flat * 0.62,
    up = span(t, from - 0.03, from + 0.3),
    down = span(t, from + 0.28, from + 0.7),
    rise = Math.sin(up * Math.PI * 0.5) * (1 - down * down);
  if (rise > 0.02) {
    const N = 40,
      foot = mix(17, 27, up),
      /** Round the crown: `k` of the way from its foot to its lip. */
      line = (k: number) =>
        Array.from({ length: N + 1 }, (_, i) => {
          const half = i / N,
            a = Math.PI * (near ? half : 1 + half),
            // Three rounded lobes a half, low where the halves meet.
            lobe = 0.5 - 0.5 * Math.cos(half * TAU * 3),
            h =
              (13 + 34 * lobe * (0.7 + 0.3 * Math.sin(half * Math.PI))) * rise,
            r = foot * (1 + 0.62 * k * k);
          return s.at({
            x: x + Math.cos(a) * r,
            y: Math.sin(a) * r * f - h * k,
          });
        }),
      a = Math.min(1, rise * 4),
      lip = line(1),
      root = line(0);
    g.lineStyle(5 * s.u, INK, a).strokePoints(lip);
    g.fillStyle(near ? SEA.shallow : SEA.deep, a).fillPoints(
      [...lip, ...[...root].reverse()],
      true,
    );
    if (near)
      g.fillStyle(SHINE, a).fillPoints([...lip, ...line(0.62).reverse()], true);
    g.lineStyle(2.4 * s.u, near ? FOAM : SHINE, a).strokePoints(lip);
  }
  // Drops thrown off it, in front.
  if (!drops) return;
  const fly = span(t, from + 0.02, from + 0.72);
  if (fly > 0 && fly < 1)
    for (let i = 0; i < 8; i++) {
      const v = mix(-1, 1, (i + hash(i + x) * 0.8) / 7.8),
        h = (56 + 40 * hash(i + 15)) * (1 - Math.abs(v) * 0.4),
        p = s.at({
          x: x + v * 42 * easeOut(fly),
          y: -h * 4 * fly * (1 - fly),
        }),
        r = (4.6 - 2 * Math.abs(v)) * (1 - fly * 0.4) * s.u,
        a = Math.min(1, (1 - fly) * 3);
      g.fillStyle(INK, a).fillCircle(p.x, p.y, r + 1.5 * s.u);
      g.fillStyle(SEA.shallow, a).fillCircle(p.x, p.y, r);
      g.fillStyle(FOAM, a).fillCircle(p.x - r * 0.25, p.y - r * 0.3, r * 0.5);
    }
}

/** Up once more: its back and eye out of the water, and a fountain of stars. */
function spout(g: G, s: Stage, t: number, alpha: number, plain: boolean) {
  const up = smoothstep(1.35, 1.7, t);
  if (up <= 0) return;
  const cx = -74,
    w = 35,
    h = 26 * up,
    a = alpha * up,
    dome = (k: number, from = 0, to = 1) =>
      Array.from({ length: 15 }, (_, i) => {
        const turn = Math.PI * (1 + mix(from, to, i / 14));
        return s.at({
          x: cx + Math.cos(turn) * w * k,
          y: -5 + Math.sin(turn) * h * k,
        });
      });
  solidShape(g, dome(1), BODY, INK, 2.6 * s.u, a);
  g.fillStyle(BACK, a).fillPoints(
    [...dome(1, 0.12, 0.88), ...dome(0.66, 0.12, 0.88).reverse()],
    true,
  );
  g.lineStyle(2.4 * s.u, SHINE, a).strokePoints(dome(0.84, 0.3, 0.62));
  const e = s.at({ x: cx + 20, y: -5 - h * 0.34 });
  g.fillStyle(INK, a).fillCircle(e.x, e.y, 3.4 * s.u);
  g.fillStyle(0xffffff, a).fillCircle(e.x + s.u, e.y - 1.2 * s.u, 1.3 * s.u);
  // The water it stands in laps its sides.
  const lap = Array.from({ length: 33 }, (_, i) => {
    const k = i / 32;
    return s.at({
      x: cx + mix(-w - 9, w + 9, k),
      y: -4 + 2.4 * Math.sin(k * 19 + t * 5) + 3 * Math.sin(k * Math.PI),
    });
  });
  g.lineStyle(5 * s.u, FOAM, a).strokePoints(lap);
  for (let i = 0; i < 17; i += plain ? 3 : 1) {
    if (t < 1.5 + 0.025 * i) continue;
    const k = (hash(i) + (t - 1.5) * 1.05) % 1,
      v = mix(-1, 1, hash(i + 50)),
      p = s.at({ x: cx + v * 34 * k, y: -30 - 210 * k * (1 - k) });
    cutStar(
      g,
      p.x,
      p.y,
      (i % 3 ? 5.5 : 8.5) * s.u * (1 - k * 0.4),
      STAR,
      alpha * Math.min(1, k * 5, (1 - k) * 4),
    );
  }
}

export const TIDAL_WHALE: DrawnVictory = {
  length: LENGTH,
  still: 0.62,
  reach: { w: 244, h: 180, feet: 0.68 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc, SIZE),
      stay = 1 - span(t, 2.4, LENGTH),
      run = LEAP[1] - LEAP[0],
      /** When it is in the water's surface: coming out, going in. */
      out = [LEAP[0], LEAP[0] + (run * LONG) / (1 + LONG)] as const,
      into = [LEAP[0] + run / (1 + LONG), LEAP[1]] as const;
    sea(under, s, t, flat, life(t, 0, 0.3, 2.4, LENGTH), plain);
    if (!plain) starfall(under, s, t);
    foamRing(under, s, FROM, t, out, flat);
    foamRing(under, s, TO, t, into, flat);
    splash(under, s, FROM, t, out, flat, false, false);
    splash(under, s, TO, t, into, flat, false, false);
    whale(under, s, mix(0, 1 + LONG, span(t, ...LEAP)), t, stay, plain);
    splash(under, s, FROM, t, out, flat, true, !plain);
    splash(under, s, TO, t, into, flat, true, !plain);
    spout(under, s, t, stay, plain);
  },
};
