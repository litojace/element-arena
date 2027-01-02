import { smoothstep } from "../../animation/fade-curves";
import { chips, shard } from "../../fx-bits/crystal";
import { PLUME, feather } from "../../fx-bits/feather";
import { lane } from "../../fx-bits/lane";
import { inBackOf, inFrontOf } from "../../fx-bits/around";
import { fxFor, type Fx } from "../../fx-engine";
import { hash, type G } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { drawnByBeam, reachInto } from "../struck";
import { beakTones } from "./nib";

/**
 * Focus Shot: "Aim a moment, then fire an instant beam across the court." Two
 * feathers close on the aim like a sight while a splinter of crystal grows
 * between them; then one needle of glass, as wide as the lane, stands in
 * whoever it hit for a blink, splits down its middle and drops in pieces.
 */
/** How high over the ground line it is held and flies. */
const LIFT = 10,
  FEET = 17,
  LASTS = 0.55,
  /** Seconds the needle stands whole before it breaks. */
  STANDS = 0.1;
const LANE = { edge: PLUME.ink, rim: PLUME.pale };

const windup: MoveFx["windup"] = (g, a, x, y, angle, _ax, _ay, color, k) => {
  const fx = fxFor(g.scene),
    [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    at = (d: number, side = 0): Pt => ({
      x: x + cos * d - sin * side,
      y: y - LIFT + sin * d + cos * side,
    }),
    shown = Math.min(1, k * 8),
    shuts = fx.reduced ? 1 : smoothstep(0, 0.85, k),
    layer = fx.stand(sin > 0.3 ? inFrontOf(y) : inBackOf(y));
  lane(fx, a, at(0), at(a.range), color, shown, k, LANE);
  // The line it will take, clear once the sight has closed.
  const [near, end] = [at(78), at(a.range)];
  fx.essential(() =>
    fx.floorSolid
      .lineStyle(1.6, 0xffffff, (0.2 + 0.7 * shuts) * shown)
      .lineBetween(near.x, near.y, end.x, end.y),
  );
  for (const side of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const wide = 7 + (24 - 6 * i) * (1 - shuts),
        root = at(34 + i * 13, side * wide),
        tip = at(66 + i * 13, side * (wide + 9 * (1 - shuts) + 2 - 3 * i));
      feather(
        layer,
        root,
        tip,
        5.5,
        i ? PLUME.rust : side < 0 ? PLUME.sky : color,
        shown,
      );
    }
  shard(
    layer,
    at(56),
    angle,
    46 * smoothstep(0.15, 0.9, k),
    5,
    0.3,
    beakTones(color),
    shown,
  );
};

/** The needle from `d0` to `d1` along the aim: inked, lit above, a white edge. */
function needle(
  fx: Fx,
  layer: number,
  at: (d: number, side?: number) => Pt,
  d0: number,
  d1: number,
  half: number,
  color: number,
  alpha: number,
) {
  const g = fx.stand(layer),
    body = (w: number) => [
      at(d0),
      at(d0 + 26, -w),
      at(d1 - 34, -w),
      at(d1),
      at(d1 - 34, w),
      at(d0 + 26, w),
    ],
    tones = beakTones(color);
  g.fillStyle(tones.ink, alpha).fillPoints(body(half + 2), true);
  g.fillStyle(tones.shade, alpha).fillPoints(body(half), true);
  g.fillStyle(tones.lit, alpha).fillPoints(
    [at(d0), at(d0 + 26, -half), at(d1 - 34, -half), at(d1)],
    true,
  );
  const [a, b] = [at(d0 + 20, -half * 0.3), at(d1 - 10)];
  g.lineStyle(1.5, tones.core, alpha).lineBetween(a.x, a.y, b.x, b.y);
}

/** The white crack that runs down its middle, back from the tip, `k` 0 to 1. */
function split(
  g: G,
  at: (d: number, side?: number) => Pt,
  d0: number,
  d1: number,
  half: number,
  seed: number,
  k: number,
) {
  const n = Math.max(3, Math.round((d1 - d0) / 26)),
    pts = Array.from({ length: n + 1 }, (_, i) =>
      at(
        d1 - 8 - (d1 - d0 - 8) * k * (i / n),
        i ? (i % 2 ? 1 : -1) * half * (0.1 + 0.4 * hash(seed + i)) : 0,
      ),
    ),
    alpha = smoothstep(0, 0.3, k);
  g.lineStyle(4.6, PLUME.ink, 0.8 * alpha).strokePoints(pts);
  g.lineStyle(2.4, 0xffffff, alpha).strokePoints(pts);
}

const beam: MoveFx["beam"] = (scene, a, x, y, tx, ty, color, shot) => {
  const fx = fxFor(scene),
    long = Math.hypot(tx - x, ty - y),
    angle = Math.atan2(ty - y, tx - x),
    [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    at = (d: number, side = 0): Pt => ({
      x: x + cos * d - sin * side,
      y: y - LIFT + sin * d + cos * side,
    }),
    // "More damage at long range": more of it breaks, and harder.
    far = Math.min(1, long / Math.max(1, a.range)),
    /** As wide as the lane: that is what it hits. */
    half = a.radius,
    start = Math.min(30, long * 0.4),
    tones = beakTones(color),
    layer = Math.min(y, ty) + FEET - 8,
    step = fx.lavish ? 42 : 84,
    seed = tx + ty,
    since = fx.time;
  /** Where its point is: in whoever it hit, till it breaks. */
  let tip = long;
  fx.shake(90 + 40 * far, 0.0025 + 0.002 * far);
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      left = 1 - smoothstep(STANDS, STANDS + 0.17, t);
    if (t <= STANDS) tip = reachInto(scene, { x, y }, angle, long, since);
    if (left > 0) lane(fx, a, at(0), at(long), color, left, 1, LANE);
    if (fx.reduced) {
      const alpha = 1 - smoothstep(0.25, 1, k);
      needle(fx, layer, at, start, tip, half, color, alpha);
      return;
    }
    // It cracks from her end: what is past the crack still stands whole.
    const crack = start + (tip - start) * smoothstep(STANDS, STANDS + 0.09, t),
      whole = tip - crack > 62;
    if (whole) {
      needle(fx, layer, at, crack, tip, half, color, 1);
      split(
        fx.stand(layer),
        at,
        crack,
        tip,
        half,
        seed,
        smoothstep(0, 0.045, t),
      );
    }
    const pieces = Math.max(1, Math.round((tip - start) / step));
    if (t > STANDS)
      for (let i = 0; i < pieces; i++) {
        const d = start + ((i + 0.5) / pieces) * (tip - start);
        if (d > crack && whole) continue;
        const own = hash(seed + i * 1.7),
          // Fired at someone touching her, it has no length to share out.
          age = Math.max(0, t - STANDS - 0.09 * (d / (tip || 1))),
          falls = Math.min(LIFT + FEET - 3, 26 * age + 260 * age * age),
          p = at(d, (own - 0.5) * 60 * age);
        shard(
          fx.stand(p.y + LIFT + FEET - 8, {
            x: p.x,
            up: LIFT + FEET - 8 - falls,
          }),
          { x: p.x, y: p.y + falls },
          angle + (own - 0.5) * 9 * age,
          Math.min(42, ((tip - start) / pieces) * 0.8) * (1 - 0.3 * k),
          half * 0.8,
          own * 2 - 1,
          tones,
          1 - smoothstep(0.38, LASTS, t),
        );
      }
    // Splinters thrown on past whoever it hit.
    chips(
      (footY, aloft) => fx.stand(footY, aloft),
      { x: tx + cos * 24, y: ty + 6 + sin * 24 },
      12,
      Math.round((fx.lavish ? 5 : 3) + 4 * far),
      100 + 30 * far,
      15,
      t,
      LASTS,
      seed,
      tones,
      { way: angle, wide: 0.75 },
    );
  });
};

export const focusShot: MoveFx = { windup, beam, hit: drawnByBeam };
