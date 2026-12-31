import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  billow,
  curveAt,
  cutStar,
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
import type { DrawnVictory } from "./victory";

/**
 * Splashdown (Tidelotl's feat): one breaker rears up at the winner's left,
 * curls over behind and crashes at the right; the spray flies up, and the
 * wash runs off over the floor and leaves Tidelotl's pearl.
 *
 * Seconds: reared up at 0.55, the lip falls 0.72–1.0, spray 1.0–1.7, wash
 * gone by 2.7, pearl by 3.
 */
const LENGTH = 3;

const SEA = {
  ink: 0x0b3f52,
  deep: 0x116d83,
  base: 0x1f9db0,
  lit: 0x59d3cf,
  thin: 0xb4f5e4,
  foam: 0xffffff,
  shade: 0xb9dfe8,
};

const pts = (l: [number, number][]): Pt[] => l.map(([x, y]) => ({ x, y }));
/** A breaker from its side: up its back to the tip of the lip, and inside. */
interface Shape {
  back: Pt[];
  inside: Pt[];
}
const REARED: Shape = {
  back: pts([
    [-134, 3],
    [-126, -28],
    [-113, -64],
    [-94, -98],
    [-72, -109],
    [-42, -99],
    [-10, -90],
    [14, -73],
    [24, -48],
  ]),
  inside: pts([
    [-6, 4],
    [-34, 0],
    [-56, -14],
    [-70, -36],
    [-68, -60],
    [-50, -76],
    [-24, -78],
    [4, -66],
    [24, -48],
  ]),
};
const FALLEN: Shape = {
  back: pts([
    [-130, 3],
    [-122, -14],
    [-98, -34],
    [-66, -56],
    [-30, -72],
    [8, -74],
    [44, -58],
    [66, -30],
    [74, 4],
  ]),
  inside: pts([
    [0, 4],
    [-22, 0],
    [-38, -10],
    [-42, -24],
    [-30, -40],
    [-4, -49],
    [26, -43],
    [54, -20],
    [74, 4],
  ]),
};
/** Low water: `s` with its height taken, before it rears and after it falls. */
const low = (s: Shape, wide: number, off: number): Shape => {
  const sink = (p: Pt) => ({ x: p.x * wide + off, y: 4 + (p.y - 4) * 0.04 });
  return { back: s.back.map(sink), inside: s.inside.map(sink) };
};
const SWELL = low(REARED, 0.72, -30),
  SPREAD = low(FALLEN, 1, 4);

function shapeAt(t: number): Shape {
  const blend = (a: Shape, b: Shape, k: number): Shape => {
    const line = (p: Pt[], q: Pt[]) =>
      p.map((v, i) => ({ x: mix(v.x, q[i].x, k), y: mix(v.y, q[i].y, k) }));
    return { back: line(a.back, b.back), inside: line(a.inside, b.inside) };
  };
  if (t < 0.6) return blend(SWELL, REARED, easeOut(span(t, 0.02, 0.6)));
  if (t < 1) {
    // It hangs a moment, then goes faster and faster.
    const k = span(t, 0.62, 1);
    return blend(REARED, FALLEN, k ** 2.4);
  }
  return blend(FALLEN, SPREAD, smoothstep(1, 1.34, t));
}

/** The line `v` of the way from the inside (0) to the back (1), `n` steps; `v`
 *  may change along it (0 to 1). */
function lineOf(
  w: Shape,
  v: number | ((along: number) => number),
  n: number,
  from = 0,
  to = 1,
): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = mix(from, to, i / n),
      a = curveAt(w.inside, k),
      b = curveAt(w.back, k),
      across = typeof v === "number" ? v : v(i / n);
    return { x: mix(a.x, b.x, across), y: mix(a.y, b.y, across) };
  });
}

function breaker(g: G, s: Stage, t: number, a: number, plain: boolean) {
  const w = shapeAt(t),
    n = plain ? 16 : 28,
    line = (v: Parameters<typeof lineOf>[1], from = 0, to = 1, m = n) =>
      lineOf(w, v, m, from, to).map(s.at),
    band = (u: number, v: number) => [...line(u), ...line(v).reverse()],
    // Light on its back: it starts as a point and widens inward, up the wave.
    gleam = (u: number, v: number, from: number, to: number) => [
      ...line((k) => mix(v, u, smoothstep(0, 0.55, k)), from, to),
      ...line(v, from, to).reverse(),
    ];
  solidShape(g, band(0, 1), SEA.base, SEA.ink, 2 * s.u, a);
  // Inside the curl it is deep; at the back and the thin top light comes in.
  g.fillStyle(SEA.deep, a).fillPoints(band(0, 0.4), true);
  g.fillStyle(SEA.lit, a).fillPoints(gleam(0.72, 0.97, 0.06, 0.97), true);
  g.fillStyle(SEA.thin, a).fillPoints(gleam(0.84, 0.97, 0.3, 0.93), true);
  // Water drawn up its face, line beside line.
  const pulls = plain ? 2 : 5;
  for (let i = 0; i < pulls; i++) {
    const v = 0.12 + (0.5 * i) / pulls,
      from = 0.04 + 0.05 * (i % 2) + 0.03 * Math.sin(t * 5 + i),
      to = 0.8 + 0.05 * (i % 3);
    g.lineStyle(
      (i % 2 ? 1.4 : 2.2) * s.u,
      i % 2 ? SEA.thin : SEA.lit,
      0.85 * a,
    );
    g.strokePoints(line(v, from, to, plain ? 9 : 14));
  }
  return w;
}

/** Foam: a ragged band along its crest, thick at the lip, with claws there. */
function crest(g: G, s: Stage, w: Shape, t: number, a: number, plain: boolean) {
  const high = Math.max(...w.back.map((p) => -p.y)) / 109,
    grow = Math.min(1, high * 1.15);
  if (grow < 0.1) return;
  const tip = w.back[w.back.length - 1],
    line = Array.from({ length: 11 }, (_, i) =>
      curveAt(w.back, mix(0.3, 1, i / 10)),
    ),
    n = plain ? 18 : 34,
    // Scalloped: each lobe of foam bulges, and creeps along.
    band = (wide: number) =>
      limb(
        line,
        (k) =>
          wide *
          grow *
          // It starts as a point, down the wave's back.
          smoothstep(-0.02, 0.12, k) *
          mix(1.2, 7.6, smoothstep(0, 0.8, k)) *
          (0.72 + 0.5 * Math.abs(Math.sin(k * 15 + t * 3))),
        n,
      ).map(s.at),
    claws = Array.from({ length: plain ? 3 : 6 }, (_, i) => {
      const k = mix(0.72, 1, i / (plain ? 2 : 5)),
        p = curveAt(w.back, k),
        long = mix(15, 25, hash(i + 4)) * grow,
        lean = mix(0.1, 0.8, k * k),
        sway = Math.sin(t * 9 + i),
        at = (dx: number, dy: number) => ({
          x: p.x + dx - dy * lean,
          y: Math.min(5, p.y + dy),
        });
      // A finger of foam: thick at the lip, bent back, a round drop at its end.
      return limb(
        [at(0, -2), at(1.5, long * 0.5), at(-2.5 + sway, long * 0.95)],
        (q) => mix(6.4, 2.2, q) + 1.5 * Math.exp(-(((q - 0.9) / 0.13) ** 2)),
        9,
      ).map(s.at);
    });
  for (const c of claws) solidShape(g, c, SEA.shade, SEA.ink, 1.7 * s.u, a);
  solidShape(g, band(1), SEA.shade, SEA.ink, 1.7 * s.u, a);
  for (const c of claws) g.fillStyle(SEA.foam, a).fillPoints(c, true);
  g.fillStyle(SEA.foam, a).fillPoints(
    band(0.8).map((p) => ({ x: p.x - 0.8 * s.u, y: p.y - 1.1 * s.u })),
    true,
  );
  // Drops thrown off the lip.
  const drops = plain ? 3 : 7;
  for (let i = 0; i < drops; i++) {
    const k = (t * 1.9 + hash(i + 7)) % 1,
      p = s.at({
        x: tip.x - 26 + 44 * hash(i + 2) + 26 * k,
        y: tip.y - 30 - 16 * Math.sin(k * 3) + 34 * k * k,
      });
    g.fillStyle(SEA.foam, a * grow * Math.min(1, k * 6, (1 - k) * 4));
    disc(g, p.x, p.y, mix(1.6, 3, hash(i)) * s.u);
  }
}

/** Surf boiling where the breaker stands in the floor. */
function foot(g: G, s: Stage, w: Shape, t: number, a: number, plain: boolean) {
  const from = w.back[0].x + 2,
    to = w.inside[0].x + 8,
    n = plain ? 9 : 16,
    puffs = Array.from({ length: n }, (_, i) => {
      const k = (i + 0.4 * hash(i + 30)) / (n - 1);
      return {
        p: s.at({
          x: mix(from, to, Math.min(1, k)),
          y: 4 + 2.4 * Math.sin(i * 2.4),
        }),
        r: mix(5, 10, hash(i + 13)) * (0.9 + 0.1 * Math.sin(t * 9 + i)) * s.u,
      };
    });
  for (const [tone, grow, up] of [
    [SEA.shade, 1.12, 0],
    [SEA.foam, 0.86, 0.22],
  ]) {
    g.fillStyle(tone, a);
    for (const { p, r } of puffs)
      g.fillEllipse(p.x, p.y - r * up, r * 2.4 * grow, r * 1.15 * grow, 13);
  }
}

/** The burst's heads: across, up, and how big; the tall ones in the middle. */
const BURST = [
  [-27, 10, 17],
  [27, 10, 17],
  [0, 18, 25],
  [-18, 34, 18],
  [19, 33, 17],
  [-34, 38, 9],
  [37, 34, 8.5],
  [1, 50, 17],
  [-15, 63, 10],
  [15, 66, 9.5],
  [2, 74, 7],
] as const;
/** Where the lip hits the floor: a crown of water thrown up, then rain. */
function spray(g: G, s: Stage, t: number, plain: boolean) {
  const up =
    easeOut(span(t, 0.95, 1.2)) * (1 - smoothstep(1.26, 1.72, t) ** 1.4);
  if (up > 0.03) {
    // The burst: heads of white water thrown up and out, one ragged mass.
    // Its edge goes under all of them, so no line crosses the white.
    const heads = BURST.map(([x, y, r], i) => ({
      x: 74 + x * mix(0.55, 1, up),
      y: 2 - y * up,
      r: r * mix(0.55, 1, up),
      i,
    }));
    const layer = (tone: number, grow: number, dy: number, dx = 0) => {
      g.fillStyle(tone);
      for (const h of heads)
        g.fillPoints(
          billow(h.r * grow, h.r * grow * 0.94, h.i + 3, {
            n: plain ? 14 : 30,
            puffs: 4,
            rough: 0.07,
            roll: t * 1.5,
          }).map((p) =>
            s.at({
              x: Math.min(140, h.x + dx + p.x),
              y: Math.min(6, h.y + dy + p.y),
            }),
          ),
          true,
        );
    };
    layer(SEA.ink, 1.1, 0);
    layer(SEA.lit, 1, 0);
    layer(SEA.thin, 0.86, -1.5, -1);
    layer(SEA.foam, 0.68, -3, -2);
    g.fillStyle(SEA.foam);
    for (let i = 0; i < (plain ? 5 : 9); i++) {
      const p = s.at({ x: 42 + 8 * i * (plain ? 2 : 1), y: 4 + 2 * (i % 2) }),
        r = mix(8, 13, hash(i + 40)) * Math.min(1, up * 2) * s.u;
      g.fillEllipse(p.x, p.y, r * 2, r, 13);
    }
  }
  const drops = plain ? 8 : 18;
  for (let i = 0; i < drops; i++) {
    const at = 1 + 0.1 * hash(i + 3),
      k = span(t, at, at + mix(0.6, 1, hash(i)));
    if (k <= 0 || k >= 1) continue;
    const v = hash(i + 11) * 2 - 1,
      p = s.at({
        x: Math.min(141, 72 + v * 66 * k ** 0.8),
        y: 4 - mix(200, 400, hash(i + 5)) * k * (1 - k),
      });
    g.fillStyle(i % 3 ? SEA.foam : SEA.thin, Math.min(1, (1 - k) * 5));
    disc(g, p.x, p.y, mix(1.8, 3.8, hash(i + 6)) * s.u);
  }
}

/** The wash: a thin sheet running off, torn rows of foam at its edge. */
function wash(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const k = span(t, 1, 2.75);
  if (k <= 0 || k >= 1) return;
  const out = easeOut(k),
    a = 1 - smoothstep(0.35, 1, k),
    c = { x: 4, y: 3 };
  softPool(g, s, { ...c, w: 250, flat: flat * 0.8 }, SEA.lit, 0.75 * a, 7);
  for (const [row, lag] of [
    [0, 0],
    [1, 0.26],
  ]) {
    if (plain && row) continue;
    const rx = mix(56, 122, out) * (1 - lag),
      n = 13;
    for (let i = 0; i < n; i++) {
      // A row of surf breaks into lengths, and each is drawn thinner.
      const thin = hash(i * 3 + row * 50),
        here = 1 - smoothstep(0.15 + 0.6 * thin, 0.42 + 0.58 * thin, k);
      if (here <= 0.02) continue;
      const mid = ((i + 0.5) / n) * TAU,
        half = (0.56 * here * TAU) / n,
        crestLine = Array.from({ length: 7 }, (_, j) => {
          const b = mid + half * ((j / 6) * 2 - 1),
            r =
              rx * (1 + 0.05 * Math.sin(b * 6 + row) + 0.03 * Math.sin(b * 17));
          return {
            x: c.x + Math.cos(b) * r,
            y: c.y + Math.sin(b) * r * flat * 0.72,
          };
        }),
        wide = mix(2.6, 5, hash(i + 21)) * (1 - 0.4 * k) * (row ? 0.7 : 1),
        surf = (dy: number, w: number) =>
          limb(
            crestLine.map((p) => ({ x: p.x, y: p.y + dy })),
            (q) =>
              w *
              wide *
              Math.sin(Math.PI * (0.08 + 0.84 * q)) *
              (0.75 + 0.35 * Math.abs(Math.sin(q * 9 + i))),
            12,
          ).map(s.at);
      g.fillStyle(SEA.shade, a).fillPoints(surf(1.5, 1), true);
      g.fillStyle(SEA.foam, a).fillPoints(surf(0, 0.9), true);
    }
  }
}

/** What the sea leaves: Tidelotl's pearl, rolled in by the wash. */
function pearl(g: G, s: Stage, t: number, flat: number) {
  const come = smoothstep(1.05, 1.25, t),
    here = come * (1 - smoothstep(2.65, 2.95, t));
  if (here <= 0) return;
  const roll = easeOut(span(t, 1.05, 2)),
    x = mix(-18, -72, roll),
    p = s.at({ x, y: -2 }),
    r = 7 * come * s.u;
  softPool(g, s, { x: x + 1, y: 5, w: 26, flat }, SEA.ink, 0.6 * here, 5);
  g.fillStyle(0x8a5f7c, here);
  disc(g, p.x, p.y, r + 1.4 * s.u);
  g.fillStyle(0xf2c6d6, here);
  disc(g, p.x, p.y, r);
  g.fillStyle(0xfff0f4, here);
  disc(g, p.x - r * 0.18, p.y - r * 0.2, r * 0.72);
  g.fillStyle(0xffffff, here);
  disc(g, p.x - r * 0.35, p.y - r * 0.4, r * 0.28);
  const glint = Math.sin(Math.PI * span(t, 1.9, 2.5));
  cutStar(
    g,
    p.x + 3 * s.u,
    p.y - 5 * s.u,
    9 * glint * s.u,
    { ink: 0x8a5f7c, lit: 0xffffff, shade: 0xffd9e6 },
    glint,
  );
}

export const SPLASHDOWN: DrawnVictory = {
  length: LENGTH,
  still: 0.68,
  reach: { w: 290, h: 166, feet: 0.58 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 10),
      up = smoothstep(0, 0.4, t) * (1 - smoothstep(1, 1.5, t));
    softPool(
      under,
      s,
      { x: -46, y: 5, w: 186, flat },
      SEA.ink,
      0.42 * up,
      plain ? 5 : 11,
    );
    wash(under, s, t, flat, plain);
    pearl(under, s, t, flat);
    const sunk = 1 - smoothstep(1.16, 1.36, t);
    if (sunk > 0) {
      const w = breaker(under, s, t, a * sunk, plain);
      crest(under, s, w, t, a * sunk, plain);
      foot(under, s, w, t, a * sunk * (1 - smoothstep(1.05, 1.3, t)), plain);
    }
    spray(under, s, t, plain);
  },
};
