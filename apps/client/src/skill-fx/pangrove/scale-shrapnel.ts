import type { Ability, Projectile } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { flightInto, noteFlight } from "../../fx-bits/flight";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import { ease, hash, type G, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { footShade, onRing } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { flatPlate, plateOf } from "./plate";

/**
 * Scale Shrapnel: plates off Pangrove's back fly point first, rolling, in a
 * fan. Where one lands it drops to the floor, sticks there and wilts.
 */
const FEET = WORLD_ART.fighterFeet;
/** They fly at this height over their shadows. */
const HIGH = 14;
const WILTS = 620;
const DROPS = 90;

/** The fan they fly over, scored on the floor as they leave. */
function shed(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = plateOf(color),
    half = (a.fan ?? 1.2) / 2,
    foot = y + FEET - 6;
  shot(fx.reduced ? 200 : 300, (k) => {
    const far = fx.reduced ? a.range : a.range * ease(clamp01(k * 1.4)),
      fade = 1 - smoothstep(0.35, 1, k),
      rim = Array.from({ length: 9 }, (_, i) =>
        onRing(x, foot, far, angle - half + (half * i) / 4),
      );
    fx.floorSolid
      .fillStyle(tones.lit, 0.16 * fade)
      .fillPoints([{ x, y: foot }, ...rim], true);
    for (const p of [rim[0], rim[8]])
      fx.floorSolid
        .lineStyle(2, tones.ink, 0.4 * fade)
        .lineBetween(
          x + (p.x - x) * 0.14,
          foot + (p.y - foot) * 0.14,
          p.x,
          p.y,
        );
  });
}

function flies(g: G, pr: Projectile, now: number) {
  noteFlight(g.scene, pr);
  const fx = fxFor(g.scene),
    r = pr.ability.radius,
    way = Math.atan2(pr.vy, pr.vx),
    // Rolling about its keel: broad, then nearly edge on.
    roll = fx.reduced ? 1 : Math.abs(Math.cos(now / 70 + pr.id * 1.7));
  fx.floorSolid
    .fillStyle(0x17132b, 0.24)
    .fillEllipse(pr.x, pr.y + 10, r * 2, r * 0.8);
  flatPlate(
    shotLayer(fx, pr),
    pr.x,
    pr.y - HIGH,
    r * 2.9,
    way,
    plateOf(pr.color),
    1,
    0.1 + 0.16 * roll,
  );
}

function sticks(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    way = flightInto(scene, a.id, x, y) ?? 0,
    seed = hash(Math.round(x * 7 + y * 13)),
    long = a.radius * 2.5,
    // It glances on a little way, to one side of what it met.
    to = {
      x: x + Math.cos(way) * 8,
      y: y + FEET - 6 + (seed - 0.5) * 14,
    },
    // Low and leaning the way it flew: nothing to walk into.
    lies = Math.atan2(Math.sin(way) * 0.6 + 0.22, Math.cos(way)) + (seed - 0.5);
  shot(fx.reduced ? 380 : WILTS, (k) => {
    const ms = k * WILTS,
      t = fx.reduced ? 1 : clamp01(ms / DROPS),
      wilts = smoothstep(0.25, 0.8, k),
      fade = 1 - smoothstep(0.6, 1, k),
      px = x + (to.x - x) * t,
      py = y - HIGH + (to.y - y + HIGH) * t * t;
    footShade(fx, to.x, to.y + 2, long * 0.7, 0.8 * fade * t);
    flatPlate(
      fx.floorSolid,
      px,
      py,
      long * (1 - 0.14 * wilts),
      way + (lies - way) * t,
      plateOf(color, wilts * 0.9),
      fade,
      0.26 - 0.1 * wilts,
    );
  });
}

export const scaleShrapnel: MoveFx = {
  cast: shed,
  projectile: flies,
  impact: sticks,
  hit: drawnByImpact,
};
