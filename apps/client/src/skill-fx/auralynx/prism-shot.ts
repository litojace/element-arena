import type { Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { hash, type G } from "../../fx-kits";
import { PRISM } from "../../ultimate-fx/crystal";
import { leaf } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { prismBar } from "./prism-bar";
import { facetTones, splinters } from "./splinters";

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

const impact: MoveFx["impact"] = (scene, a, x, y, color, shot) => {
  const fx = fxFor(scene),
    life = 0.55,
    seed = hash(x + y * 5) * 60;
  shot(life * 1000, (k) => {
    const t = k * life,
      fan = smoothstep(-0.05, 0.07, t) * (1 - smoothstep(0.12, 0.34, t));
    // The light it held, let out at once along the floor.
    if (fan > 0)
      for (let i = 0; i < 6; i++) {
        const way = seed + (i / 6) * Math.PI * 2,
          far = a.radius * (1.7 + 1.3 * smoothstep(0, 0.2, t));
        leaf(
          fx.floorSolid,
          { x: x + Math.cos(way) * 6, y: y + 16 + Math.sin(way) * 5 },
          {
            x: x + Math.cos(way) * far,
            y: y + 16 + Math.sin(way) * far * 0.6,
          },
          9,
          PRISM[i % 3],
          0.9 * fan,
        );
      }
    splinters(
      fx,
      { x, y: y + 8 },
      10,
      fx.lavish ? 4 : 2,
      fx.reduced ? 18 : 58,
      16,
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
