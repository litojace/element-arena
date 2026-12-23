import type { Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import { PRISM } from "../../ultimate-fx/crystal";
import { type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { prismBar } from "./prism-bar";
import { facetTones, splinters } from "./splinters";

/** Light thins out over its last fifth: [from, to, how strong]. */
const THINS = [
  [0, 0.8, 1],
  [0.8, 0.86, 0.72],
  [0.86, 0.93, 0.42],
  [0.93, 1, 0.16],
] as const;

/** A band of one colour, `edge(k, side)` its two sides from 0 near to 1 far. */
function ray(
  g: G,
  edge: (k: number, side: 0 | 1) => Pt,
  hue: number,
  alpha: number,
) {
  for (const [near, end, strength] of THINS)
    g.fillStyle(hue, strength * alpha).fillPoints(
      [edge(near, 0), edge(end, 0), edge(end, 1), edge(near, 1)],
      true,
    );
}

/** Fans of light let out where it breaks, and one colour's width (radians). */
const FANS = 3,
  BEAM_WIDE = 0.36;

/**
 * Prism Shot: a heavy three-sided bar of glass thrown end over end, the
 * light it splits spread in three bands behind it. It breaks on whoever it
 * hits.
 */
function fly(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius,
    a = Math.atan2(pr.vy, pr.vx),
    [dx, dy] = [Math.cos(a), Math.sin(a)],
    flown = Math.max(0, pr.ability.range - pr.remaining),
    time = fx.reduced ? 0.12 : now / 1000,
    long = Math.min(74, 16 + flown * 0.55),
    // It leaves her small, clear of her face.
    grown = 0.6 + 0.4 * smoothstep(0, 40, flown);
  fx.floorSolid
    .fillStyle(0x2c2358, 0.24)
    .fillEllipse(pr.x, pr.y + 22, r * 1.9, r * 0.6);
  PRISM.forEach((hue, i) => {
    const off = i - 1;
    ray(
      fx.floorSolid,
      (k, side) => {
        const out = off * (2 + 11 * k) + (side - 0.5) * (4 + 7 * k);
        return {
          x: pr.x - dx * long * k - dy * out,
          y: pr.y + 14 - dy * long * k + dx * out,
        };
      },
      hue,
      0.75 * smoothstep(0, 40, flown),
    );
  });
  prismBar(
    shotLayer(fx, pr),
    { x: pr.x, y: pr.y },
    a + 0.5 + time * 9 + pr.id,
    0.5,
    // Rocking about one edge, so two faces always show and it reads as a bar.
    Math.PI / 2 + 0.36 * Math.sin(time * 7 + pr.id),
    r * 2.3 * grown,
    r * 0.74 * grown,
    facetTones(pr.color, 1),
    1,
  );
}

/**
 * The light it held, let out along the floor: fans of straight-edged beams,
 * the three colours side by side as a prism throws them, strongest at the
 * break and thinning outward.
 */
function spectrum(g: G, at: Pt, far: number, turn: number, alpha: number) {
  for (let i = 0; i < FANS * PRISM.length; i++) {
    const band = i % PRISM.length,
      from =
        turn + (Math.floor(i / PRISM.length) / FANS) * TAU + band * BEAM_WIDE,
      long = far * (band === 1 ? 1 : 0.84),
      spot = (k: number, side: 0 | 1): Pt => {
        const way = from + side * BEAM_WIDE,
          r = long * (0.06 + 0.94 * k);
        return {
          x: at.x + Math.cos(way) * r,
          y: at.y + Math.sin(way) * r * 0.66,
        };
      };
    ray(g, spot, PRISM[band], alpha);
  }
}

const impact: MoveFx["impact"] = (scene, a, x, y, color, shot) => {
  const fx = fxFor(scene),
    life = 0.55,
    seed = hash(x + y * 5) * 60;
  shot(life * 1000, (k) => {
    const t = k * life,
      fan = smoothstep(-0.05, 0.05, t) * (1 - smoothstep(0.14, 0.4, t));
    if (fan > 0)
      spectrum(
        fx.ground,
        { x, y: y + 16 },
        a.radius * (2.7 + 1.9 * smoothstep(0, 0.16, t)),
        seed,
        0.95 * fan,
      );
    splinters(
      fx,
      { x, y: y + 8 },
      10,
      fx.lavish ? 4 : 2,
      fx.reduced ? 22 : 72,
      22,
      t,
      life,
      seed,
      color,
    );
  });
};

export const prismShot: MoveFx = {
  projectile: fly,
  impact,
  hit: drawnByImpact,
};
