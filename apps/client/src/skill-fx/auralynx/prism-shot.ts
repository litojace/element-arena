import type { Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import { PRISM } from "../../ultimate-fx/crystal";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { prismBar } from "./prism-bar";
import { facetTones, splinters } from "./splinters";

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
    leaf(
      fx.floorSolid,
      {
        x: pr.x - dx * long - dy * off * 13,
        y: pr.y + 14 - dy * long + dx * off * 13,
      },
      { x: pr.x - dy * off * 2, y: pr.y + 14 + dx * off * 2 },
      6,
      hue,
      0.75 * smoothstep(0, 40, flown),
    );
  });
  prismBar(
    fx.solid,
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
      spot = (way: number, k: number): Pt => ({
        x: at.x + Math.cos(way) * long * k,
        y: at.y + Math.sin(way) * long * k * 0.66,
      });
    for (const [near, end, strength] of [
      [0.06, 0.45, 1],
      [0.45, 0.75, 0.72],
      [0.75, 1, 0.4],
    ])
      g.fillStyle(PRISM[band], strength * alpha).fillPoints(
        [
          spot(from, near),
          spot(from, end),
          spot(from + BEAM_WIDE, end),
          spot(from + BEAM_WIDE, near),
        ],
        true,
      );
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
