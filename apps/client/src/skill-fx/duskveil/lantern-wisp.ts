import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import { ease, type G, type Shot } from "../../fx-kits";
import { drawnByImpact, type MoveFx } from "../move";
import { coldFlame, coldOf, letOut, soot } from "./cold-flame";

/**
 * Lantern Wisp: a will-o'-the-wisp let out of the lantern. A bright core in a
 * cold flame that streams back from it as it flies; it bursts in small licks
 * of its fire.
 */
function flight(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius * 1.05,
    dir = Math.atan2(pr.vy, pr.vx);
  fx.floorSolid
    .fillStyle(0x17132b, 0.22)
    .fillEllipse(pr.x, pr.y + 18, r * 2, r * 0.8);
  if (!fx.reduced) fx.glow(pr.x, pr.y, r * 2.1, coldOf(pr.color).flame, 0.22);
  const layer = shotLayer(fx, pr),
    { x, y } = pr,
    cos = Math.cos(dir),
    sin = Math.sin(dir);
  coldFlame(
    layer,
    x,
    y,
    r * 0.95,
    dir + Math.PI,
    fx.reduced ? pr.id : now / 1000 + pr.id,
    pr.color,
  );
  // Its core, over the flame: what hits.
  const { light } = coldOf(pr.color);
  layer.fillStyle(light, 0.8).fillCircle(x, y, r * 0.6);
  layer.fillStyle(0xffffff, 1).fillCircle(x + cos, y + sin, r * 0.38);
}

const POPS = 260;
/** It bursts: licks of it fly out to all sides and sink as they go out. */
export function wispPops(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius;
  soot(fx, x, y, 2);
  shot(fx.reduced ? 160 : POPS, (k) => {
    const out = r * (0.4 + 1.3 * ease(k)),
      fade = smoothstep(-0.1, 0.1, k) * (1 - smoothstep(0.4, 1, k));
    for (let i = 0; i < 5; i++) {
      const way = i * 1.257 + 0.4;
      coldFlame(
        fx.solid,
        x + Math.cos(way) * out,
        y - 4 + Math.sin(way) * out * 0.82 + 14 * k * k,
        r * (0.62 - 0.2 * k),
        way,
        (fx.reduced ? 0 : k * 0.26) + i * 0.3,
        color,
        fade,
      );
    }
  });
}

export const lanternWisp: MoveFx = {
  cast: letOut(5.5),
  projectile: flight,
  hit: drawnByImpact,
  impact: wispPops,
};
