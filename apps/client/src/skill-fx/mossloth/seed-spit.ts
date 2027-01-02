import type { Ability, Projectile } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { flightInto, noteFlight } from "../../fx-bits/flight";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import { TAU, ease, type G, type Shot } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { onRing } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { clump, mossOf, tuft, type MossTones } from "./moss";

/**
 * Seed Spit: a round nut in a fuzzy cap of moss, tumbling along. It plops
 * down where it lands, rolls on a little and leaves a tuft of moss.
 */
const FEET = WORLD_ART.fighterFeet;
const HUSK = { ink: 0x3a2210, shade: 0x7d4d27, nut: 0xb07a3f, pale: 0xeec98c };
const HIGH = 13;
const LASTS = 480;
/** Down on the floor by this moment, still by the next (ms). */
const FALLS = 100;
const ROLLS = 260;

/** Its outline, 1 across: round, with a little point opposite the cap. */
const SHELL = Array.from({ length: 16 }, (_, i) => {
  const a = (i * TAU) / 16;
  return {
    u: Math.cos(a) * (1 + 0.26 * Math.max(0, -Math.cos(a)) ** 6),
    v: Math.sin(a) * 0.94,
  };
});

/** The nut, its cap turned to `turn`. */
function nut(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  moss: MossTones,
  alpha: number,
) {
  const c = Math.cos(turn),
    s = Math.sin(turn),
    shell = (size: number) =>
      SHELL.map(({ u, v }) => ({
        x: x + (c * u - s * v) * r * size,
        y: y + (s * u + c * v) * r * size,
      }));
  g.fillStyle(HUSK.ink, alpha).fillPoints(shell(1.16), true);
  g.fillStyle(HUSK.shade, alpha).fillPoints(shell(1), true);
  // The light stays above it as it turns under it.
  g.fillStyle(HUSK.nut, alpha).fillCircle(x - r * 0.12, y - r * 0.16, r * 0.76);
  g.fillStyle(HUSK.pale, alpha).fillCircle(x - r * 0.3, y - r * 0.36, r * 0.22);
  for (const side of [-0.62, 0, 0.62])
    clump(
      g,
      x + c * r * (0.66 - 0.2 * Math.abs(side)) - s * r * side,
      y + s * r * (0.66 - 0.2 * Math.abs(side)) + c * r * side,
      r * 0.46,
      turn,
      side * 9,
      moss,
      alpha,
    );
}

function flies(g: G, pr: Projectile, now: number) {
  noteFlight(g.scene, pr);
  const fx = fxFor(g.scene),
    r = pr.ability.radius,
    turn = pr.vx < 0 ? -1 : 1;
  fx.floorSolid
    .fillStyle(0x17132b, 0.26)
    .fillEllipse(pr.x, pr.y + 10, r * 2, r * 0.9);
  nut(
    shotLayer(fx, pr),
    pr.x,
    pr.y - HIGH,
    r * 0.95,
    (now / (fx.reduced ? 260 : 95)) * turn + pr.id,
    mossOf(pr.color),
    1,
  );
}

function plops(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    moss = mossOf(color),
    way = flightInto(scene, a.id, x, y) ?? 0,
    turn = Math.cos(way) < 0 ? -1 : 1,
    r = a.radius * 0.95,
    foot = y + FEET - 6;
  shot(fx.reduced ? 300 : LASTS, (k) => {
    const ms = k * LASTS,
      falls = fx.reduced ? 1 : clamp01(ms / FALLS),
      rolls = fx.reduced ? 1 : ease(clamp01((ms - FALLS) / (ROLLS - FALLS))),
      fade = 1 - smoothstep(0.62, 1, k),
      // One small hop after the plop.
      hop = 7 * Math.sin(clamp01((ms - FALLS) / 110) * Math.PI),
      p = onRing(x, foot, 4 * falls + 22 * rolls, way),
      up = (HIGH + FEET - 6) * (1 - falls * falls) + (fx.reduced ? 0 : hop),
      g = fx.stand(p.y + 2, { x: p.x, up });
    tuft(
      fx.floorSolid,
      { x, y: foot + 3 },
      12,
      fx.reduced ? 1 : pop(clamp01((ms - FALLS) / 90)),
      moss,
      fade,
    );
    fx.floorSolid
      .fillStyle(0x17132b, 0.26 * fade)
      .fillEllipse(p.x, p.y + 4, r * 2, r * 0.8);
    nut(
      g,
      p.x,
      p.y - r * 0.5 - up,
      r,
      turn * (1 + falls + rolls * 2.6),
      moss,
      fade,
    );
  });
}

export const seedSpit: MoveFx = {
  projectile: flies,
  impact: plops,
  hit: drawnByImpact,
};
