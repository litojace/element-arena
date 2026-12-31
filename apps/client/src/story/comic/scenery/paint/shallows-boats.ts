/**
 * Driftdock's rowboats on the water (chapter 2, panel 14): under the eye's
 * height, so their insides show; sitting in the water, not on it; and tied
 * up for the night. The ones the flood left on the roofs, seen from below,
 * are shallows-village.ts `rowboat`.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { onLayer, relight } from "./shallows-light";
import { standIn } from "./shallows-mirror";
import { SHALLOWS } from "./shallows-palette";
import { slackRope, type Pt } from "./shallows-wood";

export interface Boat {
  band: RGB;
  seed: number;
  /** Which end is its bow: 1 the right, -1 the left. */
  bow: 1 | -1;
  /** What its rope is tied to, in the picture's px. */
  tied?: Pt;
  /** Someone stands in it: only the side nearest us is drawn, over them. */
  nearSide?: boolean;
}

const STEPS = 28;

/** A rowboat `s` long, amidships at x, the water's level at y. */
export function boatOnWater(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  o: Boat,
  light: (c: Ctx) => void,
) {
  // u runs stern -1 to bow 1.
  const at = (u: number) => x + (u * o.bow * s) / 2;
  const rise = (u: number) => (u > 0 ? 0.15 : 0.07) * Math.abs(u) ** 2.2;
  const near = (u: number): Pt => [at(u), y - s * (0.115 + rise(u))];
  const far = (u: number): Pt => [
    at(u),
    near(u)[1] - s * 0.075 * (1 - u * u) ** 0.7,
  ];
  /** Where the side goes into the water: fuller amidships, and nearer us. */
  const line = (u: number): Pt => [
    at(u * (0.87 - 0.02 * u)),
    y + s * 0.035 * (1 - u * u) ** 0.6,
  ];
  const along = (f: (u: number) => Pt, turned = false) =>
    Array.from({ length: STEPS + 1 }, (_, i) =>
      f((turned ? -1 : 1) * ((i / STEPS) * 2 - 1)),
    );
  const between = (v: number) => (u: number) => {
    const a = near(u),
      b = line(u);
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v] as const;
  };
  const foot = (px: number) => {
    const u = Math.min(1, Math.abs(px - x) / (s * 0.43));
    return y + s * 0.035 * (1 - u * u) ** 0.6;
  };
  standIn(c, foot, 0.62, (b) => {
    if (!o.nearSide) inside(b, along(far), along(near, true), s, near, far, o);
    // Its side: a painted strake under the rail, two of bare wood.
    for (const [i, [v0, v1, col]] of (
      [
        [0, 0.36, o.band],
        [0.36, 0.7, SHALLOWS.woodLit],
        [0.7, 1, SHALLOWS.wood],
      ] as const
    ).entries()) {
      const strake = [...along(between(v0)), ...along(between(v1), true)];
      trace(b, strake);
      b.fillStyle = css(col);
      b.fill();
      trace(b, strake);
      grain(
        b,
        { x: x - s / 2, y: y - s * 0.3, w: s, h: s * 0.36 },
        1,
        (tx, ty) => {
          let k = tone(
            col,
            0.06 + (fbm(tx / 30, ty / 2, o.seed + i, 3) - 0.5) * 0.4,
          );
          // Wet for a hand's breadth over the water.
          const wet = clamp01((ty - foot(tx) + s * 0.035) / (s * 0.03));
          k = mix(k, SHALLOWS.woodDeep, wet * 0.6);
          return [...k, 255] as [number, number, number, number];
        },
      );
      trace(b, strake);
      ink(b, 1.7, 0.7);
    }
    b.beginPath();
    along(near).forEach((p, i) => (i ? b.lineTo(...p) : b.moveTo(...p)));
    b.lineWidth = pen(Math.max(5, s * 0.032));
    b.strokeStyle = css(SHALLOWS.woodDeep, 0.9);
    b.stroke();
    b.lineWidth = pen(Math.max(2.4, s * 0.016));
    b.strokeStyle = css(SHALLOWS.woodLit);
    b.stroke();
    light(b);
  });
  onLayer(c, (b) => {
    ripples(b, x, y + s * 0.035, s, o.seed);
    if (o.tied) {
      const [bx, by] = near(0.93);
      const sag = Math.abs(o.tied[0] - bx) * 0.12 + 5;
      slackRope(b, [bx, by + 2], o.tied, sag, 3.6);
    }
    light(b);
  });
}

/** What shows over its rail: the far side's planking, two benches, the oars. */
function inside(
  c: Ctx,
  back: readonly Pt[],
  front: readonly Pt[],
  s: number,
  near: (u: number) => Pt,
  far: (u: number) => Pt,
  o: Boat,
) {
  trace(c, [...back, ...front]);
  c.fillStyle = css(tone(SHALLOWS.woodShade, -0.1));
  c.fill();
  ink(c, 2, 0.75);
  for (const u of [-0.38, 0.22]) {
    const w = 0.09;
    trace(c, [far(u - w), far(u + w), near(u + w), near(u - w)]);
    c.fillStyle = css(tone(SHALLOWS.woodLit, -0.06));
    c.fill();
    ink(c, 1.6, 0.7);
  }
  // An oar shipped along it, from the stern to the fore bench.
  const a = near(-0.7),
    b = far(0.34);
  c.beginPath();
  c.moveTo(a[0], a[1] - s * 0.02);
  c.lineTo(b[0], b[1] + s * 0.012);
  ink(c, Math.max(3.4, s * 0.026), 0.8);
  c.lineWidth = pen(Math.max(1.8, s * 0.014));
  c.strokeStyle = css(mix(SHALLOWS.woodLit, o.band, 0.2));
  c.stroke();
}

/** Rings going out from a still hull `s` long, broken, fainter as they go. */
function ripples(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed + 90);
  for (let i = 0; i < 3; i++) {
    const wide = s * (0.47 + i * 0.09);
    for (let k = 0; k < 5; k++) {
      const from = Math.PI * (0.08 + k * 0.17 + r() * 0.06);
      c.beginPath();
      c.ellipse(
        x,
        y - s * 0.012,
        wide,
        wide * 0.115,
        0,
        from,
        from + Math.PI * (0.05 + r() * 0.1),
      );
      c.lineWidth = pen(2.6 - i * 0.5);
      c.strokeStyle = css(SHALLOWS.foam, 0.62 - i * 0.17);
      c.stroke();
    }
  }
}

export const BOAT_SIZE = { w: 460, h: 230 } as const;
/** The captain's boat, near enough to step into: it goes over whoever is in
 *  it, in the light of `top` down to `foot`. */
export function captainsBoat(
  c: Ctx,
  top = SHALLOWS.lateLight,
  foot = SHALLOWS.lateShade,
) {
  boatOnWater(
    c,
    BOAT_SIZE.w / 2,
    132,
    400,
    { band: SHALLOWS.paintBlue, seed: 211, bow: 1, nearSide: true },
    (b) => relight(b, 0, BOAT_SIZE.h, top, foot),
  );
}
