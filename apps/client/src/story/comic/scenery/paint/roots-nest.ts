/**
 * The Nest in the Roots' hall: a bed somebody slept in. A low ring of moss
 * and dry grass with a few twigs and leaves worked in, its middle pressed
 * down to the size of whoever lay there. Hoofprints go round it.
 */
import { HALL } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { lit } from "./roots-light";
import { band } from "./roots-wood";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

/** Lying on the floor, a circle is this much as deep as it is wide. */
const FLAT = 0.3;
/** How far out (0 the middle, 1 the edge) the ring is highest, the hollow's edge. */
const CREST = 0.8,
  HOLLOW = 0.62;

/** A place in the nest `w` across at (x, y): `out` of the way at angle `a`. */
const spotIn = (x: number, y: number, w: number) => (a: number, out: number) =>
  [
    x + Math.cos(a) * w * 0.5 * out,
    y + Math.sin(a) * w * 0.5 * FLAT * out - rise(out) * w * 0.085,
  ] as const;
/** Which side the light is on: 1 to the right of `x`, -1 to the left. */
const towardLight = (x: number) => Math.sign(HALL.light.x - x) || 1;
/** How high it stands there, 0 to 1. */
const rise = (out: number) =>
  out < HOLLOW
    ? 0.05
    : Math.max(0, 1 - Math.abs(out - CREST) / (out < CREST ? 0.18 : 0.26));

/** One dry leaf, `s` long, turned `a`: two halves off a rib. */
function leaf(c: Ctx, x: number, y: number, s: number, a: number, k: number) {
  const outline = () => {
    c.beginPath();
    c.moveTo(-s / 2, 0);
    c.quadraticCurveTo(0, -s * 0.42, s / 2, 0);
    c.quadraticCurveTo(0, s * 0.42, -s / 2, 0);
  };
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(1, 0.72);
  outline();
  c.fillStyle = css(lit(ROOTS.leaf, ROOTS.leafLit, ROOTS.leafDeep, k, x, y));
  c.fill();
  ink(c, 1.3, 0.65);
  c.beginPath();
  c.moveTo(-s / 2, 0);
  c.lineTo(s * 0.42, 0);
  ink(c, 0.9, 0.4);
  c.restore();
}

/** One blade of dry grass from `from` to `to`, bent `bow`, over its own dark. */
function blade(
  c: Ctx,
  from: readonly [number, number],
  to: readonly [number, number],
  bow: number,
  wide: number,
  col: RGB,
) {
  const bend = [
    (from[0] + to[0]) / 2 + bow * 0.4,
    (from[1] + to[1]) / 2 - bow,
  ] as const;
  const line = (down: number) => {
    c.beginPath();
    c.moveTo(from[0], from[1] + down);
    c.quadraticCurveTo(bend[0], bend[1] + down, to[0], to[1] + down);
  };
  line(1);
  ink(c, wide + 1.1, 0.5);
  line(0);
  c.lineWidth = pen(wide);
  c.strokeStyle = css(col);
  c.stroke();
}

/** A twig, `s` long, with a stub where a smaller one broke off. */
function twig(c: Ctx, x: number, y: number, s: number, a: number, k: number) {
  const along = (t: number, off = 0) =>
    [
      x + Math.cos(a) * s * (t - 0.5) - Math.sin(a) * off,
      y + Math.sin(a) * s * 0.55 * (t - 0.5) + off,
    ] as const;
  const wood = css(lit(ROOTS.bark, ROOTS.barkLit, ROOTS.barkDeep, k, x, y));
  for (const [points, wide] of [
    [[along(0.55), along(0.72, -s * 0.12), along(0.8, -s * 0.2)], 0.05],
    [
      [
        along(0),
        along(0.33, s * 0.03),
        along(0.6, -s * 0.02),
        along(1, s * 0.02),
      ],
      0.065,
    ],
  ] as const) {
    band(c, points, s * wide);
    c.fillStyle = wood;
    c.fill();
    ink(c, 1.6, 0.75);
  }
}

/** The bed under the grass: earth and moss, a ring round a pressed middle. */
function mat(c: Ctx, x: number, y: number, w: number) {
  const at = spotIn(x, y, w);
  const steps = 220;
  // Tufty at its edge, never a drawn oval.
  trace(
    c,
    Array.from({ length: steps }, (_, i) => {
      const a = (i / steps) * Math.PI * 2;
      return at(a, 0.95 + (fbm(i / 3.4, 3, 911, 4) - 0.5) * 0.14);
    }),
  );
  const way = towardLight(x);
  grain(
    c,
    { x: x - w * 0.6, y: y - w * 0.3, w: w * 1.2, h: w * 0.55 },
    1.4,
    (px, py) => {
      const u = (px - x) / (w * 0.5),
        v = (py - y) / (w * 0.5 * FLAT);
      const out = Math.hypot(u, v);
      const toward = (u * way) / Math.max(0.2, out);
      // Outside the crest its near side turns to the light; inside, its far one.
      const slope = out > CREST ? toward : out > HOLLOW - 0.08 ? -toward : 0;
      const tuft = fbm(px / 9, py / 5, 913, 4) - 0.5;
      const k =
        slope * 0.45 +
        tuft * 1.1 +
        (out < HOLLOW ? 0.12 - (1 - out) * 0.1 : 0) -
        clamp01(1 - Math.abs(out - HOLLOW) / 0.12) * 0.5;
      const mossy = clamp01((fbm(px / 40, py / 17, 917, 4) - 0.44) * 3.4);
      const dry = lit(
        ROOTS.leaf,
        ROOTS.barkLit,
        ROOTS.earthDeep,
        Math.max(-1, Math.min(1, k)),
        px,
        py,
      );
      const green = lit(
        mix(ROOTS.moss, ROOTS.leafDeep, 0.35),
        ROOTS.moss,
        ROOTS.earthDeep,
        Math.max(-1, Math.min(1, k)),
        px,
        py,
      );
      return [...mix(dry, green, mossy * 0.85), 255];
    },
  );
}

/** The bed, `w` across, lying at (x, y). */
export function nest(c: Ctx, x: number, y: number, w: number) {
  const r = rng(919);
  const at = spotIn(x, y, w);
  mat(c, x, y, w);
  const straw = (k: number, px: number, py: number) =>
    lit(
      mix(ROOTS.leaf, ROOTS.bark, r()),
      ROOTS.barkLit,
      ROOTS.leafDeep,
      k,
      px,
      py,
    );
  // The hollow: deep under the side the light comes over, its far side lit.
  const way = towardLight(x);
  bloom(
    c,
    x + way * w * 0.15,
    y + w * 0.012,
    w * 0.24,
    w * 0.07,
    ROOTS.earthDeep,
    0.8,
  );
  bloom(c, x, y + w * 0.05, w * 0.27, w * 0.035, ROOTS.earthDeep, 0.6);
  // Pressed flat in the middle: long blades all lying one way, as it lay.
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2,
      out = Math.sqrt(r()) * HOLLOW * 0.86;
    const [px, py] = at(a, out);
    const long = w * (0.07 + r() * 0.09),
      turn = -0.16 + (r() - 0.5) * 0.7;
    blade(
      c,
      [px - long / 2, py - turn * long * 0.2],
      [px + long / 2, py + turn * long * 0.2],
      (r() - 0.5) * 5,
      1.5 + r() * 0.8,
      // (Darker towards the light: that wall of the hollow is in shade.)
      straw(-0.35 + r() * 0.4 - Math.cos(a) * way * out * 0.75, px, py),
    );
  }
  // Wound round the ring, each blade over the last, far side first.
  const ring = Array.from({ length: 250 }, () => ({
    a: r() * Math.PI * 2,
    out: 0.66 + r() * 0.34,
    sweep: 0.16 + r() * 0.3,
    stray: r() < 0.12,
  })).sort((p, q) => Math.sin(p.a) * p.out - Math.sin(q.a) * q.out);
  const twigs = [0.5, 1.15, 2.5, 3.6, 4.6, 5.75];
  const leaves = [0.95, 2.05, 3.05, 5.3, 6.05];
  ring.forEach(({ a, out, sweep, stray }, i) => {
    const from = at(a - sweep / 2, out);
    // A stray end sticks out of it.
    const to = at(a + sweep / 2, stray ? out + 0.2 : out + (r() - 0.5) * 0.16);
    const near = Math.sin(a);
    const [px, py] = at(a, out);
    // Its crest catches the light, its foot and the hollow's edge don't.
    const k = rise(out) * 0.7 - 0.25 + (r() - 0.5) * 0.5 - near * 0.08;
    blade(c, from, to, 1 + r() * 4, 1.6 + r() * 1.1, straw(k, px, py));
    // Twigs and leaves lie among the blades, where their turn comes.
    const here = i / ring.length;
    const depth = (angle: number) => (Math.sin(angle) + 1) / 2;
    const reached = (angle: number) =>
      depth(angle) >= here && depth(angle) < here + 1 / ring.length;
    for (const t of twigs)
      if (reached(t))
        twig(c, ...at(t, 0.84), w * 0.2, t + 1.35 + (r() - 0.5) * 0.5, 0.25);
    for (const l of leaves)
      if (reached(l))
        leaf(c, ...at(l, 0.78 + r() * 0.12), w * 0.085, r() * 6, r() * 0.6);
  });
}

/** Small hoofprints going round it, one after another. */
export function hoofprints(c: Ctx, x: number, y: number, w: number) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const out = 0.82 + (i % 2) * 0.09;
    const px = x + Math.cos(a) * w * out,
      py = y + Math.sin(a) * w * 0.27 * out;
    const s = 5.2 * (1 + Math.sin(a) * 0.22);
    c.save();
    c.translate(px, py);
    c.rotate(Math.atan2(Math.cos(a) * 0.27, -Math.sin(a)));
    // Two toes, side by side.
    for (const toe of [-1, 1]) {
      c.beginPath();
      c.ellipse(0, toe * s * 0.42, s, s * 0.32, toe * 0.12, 0, Math.PI * 2);
      c.fillStyle = css(ROOTS.earthDeep, 0.62);
      c.fill();
    }
    c.restore();
  }
}
