import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { aboveFloor, faded } from "./pens";
import {
  contactShadow,
  curveAt,
  disc,
  fewer,
  type G,
  limb,
  type Pt,
  softPool,
  solidShape,
  type Stage,
  stageAt,
} from "./shapes";

/**
 * Bloom (Garden): a closed bud taller than the fighter pushes up behind them;
 * its petals peel away one after another and come to lie round their feet,
 * the inner ones stay up as a cup, and gold pollen drifts off the stamens.
 *
 * Seconds: up at 0.3, open 0.3–1.0, pollen 0.8–1.7; it folds up again from
 * 1.6 and sinks whole by 2.3.
 */
const LENGTH = 2.35;

const PETAL = {
  ink: 0x7a1744,
  out: 0xf0528c, // its back, seen while the bud is shut
  outShade: 0xc22f6c,
  in: 0xffa3c4, // its face
  inShade: 0xf47aa8,
  tip: 0xffe3ee,
  vein: 0xd94f86,
};
const GREEN = { ink: 0x1f4a1c, base: 0x62b84a, lit: 0xb0e472, shade: 0x3d8a38 };
const GOLD = { ink: 0x8a4a08, base: 0xffc53a, lit: 0xfff0a8 };
/** Where the flower grows from the floor. */
const ROOT: Pt = { x: 0, y: -4 };

interface Petal {
  /** Which way it falls, round the flower (up the screen is away from us). */
  a: number;
  long: number;
  wide: number;
  /** When it lets go, and how far it opens (1 lies on the floor). */
  at: number;
  open: number;
}
const OUTER: Petal[] = [
  // From the back to the front, so nearer ones lie over farther ones.
  [-1.57, 0.12],
  [-2.3, 0.2],
  [-0.84, 0.16],
  [-3.02, 0.1],
  [-0.12, 0.06],
  [2.45, 0.02],
  [0.69, 0.04],
  [1.57, 0],
].map(([a, at], i) => ({
  a,
  at: 0.26 + at * 1.6,
  open: 1,
  long: mix(66, 72, hash(i + 3)),
  wide: 17,
}));
const INNER: Petal[] = [
  [-1.57, 0.2],
  [-2.25, 0.16],
  [-0.89, 0.24],
  [-2.85, 0.12],
  [-0.29, 0.1],
].map(([a, at], i) => ({
  a,
  at: 0.36 + at * 1.6,
  open: 0.46,
  long: mix(57, 62, hash(i + 13)),
  wide: 15.5,
}));

/** A petal's middle line, `o` open: shut against the bud, or out and down. */
function spine(p: Petal, o: number, flat: number): Pt[] {
  const c = Math.cos(p.a),
    d = Math.sin(p.a) * flat,
    out = (r: number, up: number): Pt => ({
      x: ROOT.x + c * r,
      y: ROOT.y + d * r - up,
    }),
    /** Shut, bent half way, and flat with its tip turned up. */
    shut = [
      out(4, 0),
      out(19, p.long * 0.34),
      out(17, p.long * 0.8),
      out(3, p.long * 1.22),
    ],
    half = [
      out(5, 0),
      out(27, p.long * 0.26),
      out(43, p.long * 0.66),
      out(56, p.long * 1.02),
    ],
    down = [
      out(6, 0),
      out(p.long * 0.42, 10),
      out(p.long * 0.78, 6),
      out(p.long * 1.02, 11 - 13 * Math.max(0, Math.sin(p.a))),
    ],
    [from, to, k] = o < 0.5 ? [shut, half, o * 2] : [half, down, o * 2 - 1];
  return from.map((q, i) => ({
    x: mix(q.x, to[i].x, k),
    y: mix(q.y, to[i].y, k),
  }));
}

/**
 * How far along a petal that hangs over toward us its crest is: what lies
 * behind it is hidden by the rest. 0 when it doesn't hang over itself.
 */
function crestOf(line: Pt[]): number {
  const down = line[3].y - line[0].y;
  if (Math.abs(line[3].x - line[0].x) >= 0.2 * down) return 0;
  let best = 0;
  for (let k = 0; k <= 0.7; k += 0.05)
    if (curveAt(line, k).y < curveAt(line, best).y) best = k;
  return best;
}

function petal(
  g: G,
  s: Stage,
  p: Petal,
  o: number,
  flat: number,
  plain: boolean,
) {
  const bent = spine(p, o, flat).map(s.at),
    crest = crestOf(bent),
    line =
      crest > 0
        ? Array.from({ length: 5 }, (_, i) =>
            curveAt(bent, mix(crest, 1, i / 4)),
          )
        : bent,
    n = plain ? 8 : 14,
    // Broad past the middle, a soft point at its tip; edge on it is narrow.
    side = mix(1, 0.72 + 0.28 * Math.abs(Math.sin(p.a)), o),
    width = (k: number) =>
      p.wide *
      side *
      s.u *
      Math.sin(Math.PI * Math.min(1, 0.1 + 0.9 * k) ** 1.18) ** 0.72,
    // From its crest on it starts round, not from the foot.
    half = (k: number) =>
      width(mix(crest, 1, k)) *
      (crest > 0 ? Math.sqrt(1 - (1 - Math.min(1, k / 0.3)) ** 2) : 1),
    // Its back shows till it leans out past upright; a near one's for longer.
    face = smoothstep(0.12, 0.45, o),
    base = mixColour(PETAL.out, PETAL.in, face),
    shade = mixColour(PETAL.outShade, PETAL.inShade, face),
    lean = (pts: Pt[]) => fewer(pts, 0.16 * s.u),
    all = limb(line, half, n),
    edge = all.slice(0, n + 1),
    far = all.slice(n + 1).reverse(),
    /** A strip along it, from `a` to `b` of its width (0 one edge, 1 the other). */
    strip = (
      a: (k: number) => number,
      b: (k: number) => number,
      k0 = 0,
      k1 = 1,
    ) => {
      const at = (f: (k: number) => number) =>
        edge.flatMap((q, i) => {
          const k = i / n;
          return k < k0 || k > k1
            ? []
            : [{ x: mix(q.x, far[i].x, f(k)), y: mix(q.y, far[i].y, f(k)) }];
        });
      return [...lean(at(a)), ...lean(at(b).reverse())];
    };
  solidShape(g, lean(all), base, PETAL.ink, 1.8 * s.u);
  // The side turned from the light (upper left).
  const lee = edge[n >> 1].x + edge[n >> 1].y > far[n >> 1].x + far[n >> 1].y;
  g.fillStyle(shade).fillPoints(
    lee
      ? strip(
          () => 0,
          () => 0.34,
        )
      : strip(
          () => 0.66,
          () => 1,
        ),
    true,
  );
  if (!plain) {
    // Pale toward its tip, and veins that fan out of its foot.
    g.fillStyle(PETAL.tip, 0.55 * face + 0.15).fillPoints(
      strip(
        (k) => 0.5 - 0.42 * (k - 0.6) * 2.4,
        (k) => 0.5 + 0.42 * (k - 0.6) * 2.4,
        0.6,
        1,
      ),
      true,
    );
    g.lineStyle(1 * s.u, PETAL.vein, 0.6);
    for (const v of [0.3, 0.5, 0.7]) {
      const vein = edge
        .slice(1, Math.round(n * (v === 0.5 ? 0.8 : 0.66)))
        .map((q, i) => {
          const f = far[i + 1],
            m = mix(0.5, v, Math.min(1, (i + 1) / 5));
          return { x: mix(q.x, f.x, m), y: mix(q.y, f.y, m) };
        });
      g.strokePoints(lean(vein));
    }
  }
}

/** Leaves at its foot, one to each side and one half behind. */
function leaves(g: G, s: Stage, o: number, plain: boolean) {
  for (const [way, long, up, w] of [
    [-1, 62, 20, 8],
    [1, 58, 26, 8],
    [-1, 40, 34, 7],
  ]) {
    const tip = {
        x: ROOT.x + way * mix(12, long, o),
        y: ROOT.y - mix(8, up, o),
      },
      line = [
        ROOT,
        { x: (ROOT.x + tip.x) / 2, y: tip.y - 6 * o },
        { x: tip.x, y: tip.y + 5 * o },
      ].map(s.at),
      half = (k: number) =>
        w * s.u * Math.sin(Math.PI * Math.min(1, 0.08 + 0.92 * k)) ** 0.8,
      n = plain ? 7 : 11,
      all = limb(line, half, n),
      mid = all.slice(0, n + 1).map((q, i) => ({
        x: (q.x + all[all.length - 1 - i].x) / 2,
        y: (q.y + all[all.length - 1 - i].y) / 2,
      }));
    solidShape(g, fewer(all, 0.16 * s.u), GREEN.base, GREEN.ink, 1.7 * s.u);
    g.fillStyle(way < 0 ? GREEN.shade : GREEN.lit, 0.75).fillPoints(
      [...all.slice(0, n + 1), ...mid.slice().reverse()],
      true,
    );
    g.lineStyle(1.2 * s.u, GREEN.ink, 0.55).strokePoints(mid);
  }
}

/** Small leaves lying round its foot on the floor, `out` of it. */
function wreath(g: G, s: Stage, out: number, plain: boolean) {
  const n = plain ? 7 : 9;
  for (let i = 0; i < n; i++) {
    // From the sides to the middle, so the nearest lies on top.
    const f = (i >> 1) / (n / 2),
      a = i % 2 ? Math.PI * (0.02 + 0.5 * f) : Math.PI * (0.98 - 0.5 * f),
      c = Math.cos(a),
      d = Math.sin(a) * 0.42,
      from = { x: c * 24, y: ROOT.y + 2 + d * 10 - 5 },
      to = { x: c * 47 * out, y: ROOT.y + 2 + d * 38 * out },
      line = [
        from,
        { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 5 },
        to,
      ].map(s.at),
      all = limb(
        line,
        (k) =>
          7.4 * s.u * Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * k)) ** 0.8,
        6,
      );
    solidShape(
      g,
      all,
      i % 3 ? GREEN.base : GREEN.lit,
      GREEN.ink,
      1.5 * s.u,
      Math.min(1, out * 1.6),
    );
    g.lineStyle(1 * s.u, GREEN.ink, 0.5 * out).strokePoints(line);
  }
}

/** The stamens in the middle, fanned out behind the fighter. */
function stamens(g: G, s: Stage, o: number, t: number, plain: boolean) {
  const n = plain ? 7 : 11;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1) - 0.5,
      sway = 1.5 * Math.sin(t * 5 + i),
      tip = {
        x: f * 62 * o + sway,
        y: ROOT.y - mix(18, 62 - Math.abs(f) * 34 + 7 * (i % 2), o),
      },
      foot = { x: f * 10, y: ROOT.y - 2 },
      a = s.at(foot),
      m = s.at({ x: mix(foot.x, tip.x, 0.45), y: mix(foot.y, tip.y, 0.62) }),
      b = s.at(tip);
    g.lineStyle(1.7 * s.u, GOLD.lit).strokePoints([a, m, b]);
    disc(g.fillStyle(GOLD.ink), b.x, b.y, 3.7 * s.u);
    disc(g.fillStyle(GOLD.base), b.x, b.y, 2.7 * s.u);
    disc(g.fillStyle(GOLD.lit), b.x - 0.8 * s.u, b.y - 0.9 * s.u, 1.1 * s.u);
  }
}
/** Pollen that lifts off them and drifts. */
function pollen(g: G, s: Stage, t: number, plain: boolean) {
  for (let i = 0; i < (plain ? 6 : 14); i++) {
    const born = 0.78 + 0.05 * (i % 7),
      k = span(t, born, born + mix(0.8, 1.1, hash(i + 2)));
    if (k <= 0 || k >= 1) continue;
    const side = i % 2 ? 1 : -1,
      p = s.at({
        x:
          side * mix(10, 66, hash(i + 5)) * easeOut(k) +
          4 * Math.sin(k * 7 + i),
        y: -34 - mix(24, 62, hash(i + 9)) * easeOut(k),
      }),
      a = Math.min(1, k * 6) * (1 - smoothstep(0.6, 1, k)),
      r = mix(1.5, 2.6, hash(i + 21)) * s.u;
    disc(g.fillStyle(GOLD.base, 0.3 * a), p.x, p.y, r * 2.2);
    disc(g.fillStyle(GOLD.lit, a), p.x, p.y, r);
  }
}

export const FLOWER_BUD: DrawnEntrance = {
  length: LENGTH,
  still: 1.15,
  reach: { w: 170, h: 172, feet: 0.67 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, 1),
      steps = plain ? 4 : 8,
      up = easeOut(span(t, 0.02, 0.3)),
      fold = smoothstep(1.55, 2.0, t),
      sink = smoothstep(1.78, 2.3, t),
      below = 100 * (1 - up) + 104 * sink,
      open = (p: Petal) => {
        const k = span(t, p.at, p.at + 0.42);
        // It drops past its place and springs back.
        return (
          p.open *
          (smoothstep(0, 1, k) + 0.06 * Math.sin(k * Math.PI * 2) * k) *
          (1 - fold)
        );
      },
      wide = open(OUTER[7]) * 0.5 + open(OUTER[0]) * 0.5,
      ground = up * (1 - sink),
      bed: Stage = { ...s, at: (p) => s.at({ x: p.x, y: p.y + below }) },
      pen =
        below > 0.01
          ? faded(
              aboveFloor(under, s.at({ x: 0, y: ROOT.y + 3 }).y),
              1 - smoothstep(2.05, 2.22, t),
            )
          : under;
    softPool(
      under,
      s,
      { x: 0, y: 2, w: mix(58, 128, wide), flat },
      0x17132b,
      0.5 * ground,
      steps,
    );
    contactShadow(
      under,
      s,
      { x: 0, y: ROOT.y + 1, w: mix(34, 74, wide) },
      ground,
    );
    leaves(pen, bed, up * (1 - fold), plain);
    const shut = 1 - wide,
      back = OUTER.slice(0, 5),
      near = OUTER.slice(5);
    for (const p of back) petal(pen, bed, p, open(p), flat * 1.25, plain);
    for (const p of INNER) petal(pen, bed, p, open(p), flat, plain);
    if (shut < 0.92) stamens(pen, bed, smoothstep(0.1, 0.8, wide), t, plain);
    for (const p of near) petal(pen, bed, p, open(p), flat * 1.25, plain);
    // Where it comes out of the floor, a wreath of leaves hides the line.
    if (below > 0.5 && ground > 0)
      wreath(
        faded(under, Math.min(1, ground * 5)),
        s,
        Math.min(1, below / 14),
        plain,
      );
    pollen(faded(under, 1 - smoothstep(1.7, 2.1, t)), s, t, plain);
  },
};
