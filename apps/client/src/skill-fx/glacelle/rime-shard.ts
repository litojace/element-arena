import type { Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { chips, iceTones, shard } from "../../fx-bits/crystal";
import { aimedLayer, shotLayer } from "../../fx-bits/aimed";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor } from "../../fx-engine";
import { hash, type G, type Shot } from "../../fx-kits";
import type Phaser from "phaser";
import { drawnByImpact, type MoveFx } from "../move";

/**
 * Rime Shard: "A small shard of ice." A chipped arrowhead of real ice,
 * turning over as it flies so its faces catch the light in turn, two crumbs
 * dropping off behind it. It breaks into chips that bounce on the floor.
 */
const LONG = 41;

function fly(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    a = Math.atan2(pr.vy, pr.vx),
    [dx, dy] = [Math.cos(a), Math.sin(a)],
    flown = Math.max(0, pr.ability.range - pr.remaining),
    time = fx.reduced ? 0 : now / 1000,
    ice = iceTones(pr.color),
    layer = shotLayer(fx, pr),
    half = pr.ability.radius * 0.95,
    // It leaves her small, clear of her face.
    grown = 0.55 + 0.45 * smoothstep(0, 40, flown);
  fx.floorSolid
    .fillStyle(ice.ink, 0.22)
    .fillEllipse(pr.x - dx * 3, pr.y + 20, 27, 8);
  if (!fx.reduced && flown > 30)
    for (let i = 0; i < 2; i++) {
      const k = (time * 3.6 + i / 2 + pr.id * 0.31) % 1,
        back = 22 + 40 * k;
      shard(
        layer,
        {
          x: pr.x - dx * back,
          y: pr.y - dy * back + 16 * k * k,
        },
        a + k * 5,
        11 * smoothstep(0, 0.2, k),
        3.4,
        0,
        ice,
        1 - smoothstep(0.55, 1, k),
      );
    }
  shard(
    layer,
    { x: pr.x, y: pr.y },
    a,
    LONG * grown,
    half * grown,
    Math.sin(time * 15 + pr.id),
    ice,
  );
}

/** It breaks: chips, and for a moment the star it cracked. */
function breaks(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    ice = iceTones(color),
    life = 0.42,
    seed = hash(x * 3 + y) * 40;
  shot(life * 1000, (k) =>
    chips(
      (y, aloft) => fx.stand(y, aloft),
      { x, y: y + 4 },
      15,
      fx.lavish ? 6 : 4,
      32,
      14,
      k * life,
      life,
      seed,
      ice,
    ),
  );
}

const cast: MoveFx["cast"] = (scene, _a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    ice = iceTones(color);
  // Rime cracks off the fin it leaves.
  shot(160, (k) => {
    const from = landmark(at, "glacelle", "fin") ?? {
      x: x + Math.cos(angle) * 18,
      y: y + Math.sin(angle) * 18,
    };
    for (const turn of [-0.8, 0.9])
      shard(
        aimedLayer(fx, at?.() ?? { x, y }, angle),
        {
          x: from.x + Math.cos(angle + turn) * 13 * k,
          y: from.y + Math.sin(angle + turn) * 13 * k + 12 * k * k,
        },
        angle + turn * (1 + 3 * k),
        10 * smoothstep(-0.2, 0.2, k),
        3.2,
        0,
        ice,
        1 - smoothstep(0.55, 1, k),
      );
  });
};

export const rimeShard: MoveFx = {
  projectile: fly,
  cast,
  impact: (scene, _a, x, y, color, shot) => breaks(scene, x, y, color, shot),
  hit: drawnByImpact,
};
