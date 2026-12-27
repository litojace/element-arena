import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { shotLayer } from "../../fx-bits/aimed";
import { TAU, ease, hash, type Follow, type G, type Shot } from "../../fx-kits";
import { landmark } from "../../fx-bits/landmarks";
import { fireTones } from "../../fire/tones";
import { flameTail, flameTongue, flare } from "../../ultimate-fx/flames";
import { footShade } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";
import { charcoal, coalChip } from "./charcoal";
import { tailKindles } from "./launch";

/**
 * Pyranda · Ember Lob: a lump of charcoal off her burning tail, tumbling over a
 * low arc with fire streaming off it. It breaks into chips where it hits.
 */
/** How far it flies before it is on its own line, not her tail's. */
const LEAVES = 90;

function flying(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    layer = shotLayer(fx, pr),
    a = pr.ability,
    tones = fireTones(pr.color, "coals"),
    flown = a.range - (Number.isFinite(pr.remaining) ? pr.remaining : a.range),
    way = Math.atan2(pr.vy, pr.vx),
    from = landmark(fx.follow(pr.owner), "pyranda", "tail"),
    near = (1 - Math.min(1, flown / LEAVES)) ** 2,
    line = {
      x: pr.x,
      y: pr.y - 12 - 16 * Math.sin(Math.PI * Math.min(1, flown / a.range)),
    },
    x = line.x,
    y = line.y + (from ? (from.y - line.y) * near : 0),
    time = fx.reduced ? 0 : now;
  footShade(fx, pr.x, pr.y + 16, a.radius * 2, 0.9);
  // Fire streams back off it, no longer than it has flown.
  flameTail(
    layer,
    x - Math.cos(way) * 3,
    y - Math.sin(way) * 3,
    a.radius * 0.95,
    Math.min(flown + 8, 62),
    way + Math.PI,
    time / 55 + pr.id,
    1,
    tones,
  );
  fx.glow(x, y, 26, tones.body, 0.6);
  charcoal(
    layer,
    { x, y, r: a.radius, turn: time / 110 + pr.id, seed: pr.id },
    1.6,
    0,
    tones,
  );
}

const fires = (
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) => tailKindles(scene, x, y, angle, color, shot, at);

const BREAKS = 360;
function breaks(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = fireTones(color, "coals"),
    seed = Math.round(x * 5 + y),
    chips = fx.lavish ? 6 : 4;
  shot(BREAKS, (k) => {
    const left = 1 - smoothstep(0.55, 1, k),
      { tall, alpha } = flare(k, 0.1, 0.25, 0.75);
    fx.glow(x, y - 8, 34, tones.gold, 0.8 * tall * alpha);
    for (let i = -1; i <= 1; i++)
      flameTongue(
        fx.stand(y + 6),
        x + i * 10,
        y + 6,
        9 - 2 * Math.abs(i),
        (40 - 13 * Math.abs(i)) * tall,
        fx.reduced ? i : k * 8 + i * 2,
        alpha,
        { tones, seed: i },
      );
    for (let i = 0; i < chips; i++) {
      const way = ((i + 0.7 * hash(seed + i)) / chips) * TAU,
        far = (18 + 22 * hash(seed + i * 3)) * ease(k);
      coalChip(
        fx.solid,
        x + Math.cos(way) * far,
        y - 8 + Math.sin(way) * far * 0.8 - 58 * k * (1 - 1.5 * k),
        a.radius * (0.5 + 0.25 * hash(seed + i * 7)),
        way + (fx.reduced ? 0 : k * 7),
        1 - k,
        tones,
        left,
      );
    }
  });
}

export const emberLob: MoveFx = {
  projectile: flying,
  cast: fires,
  impact: breaks,
  hit: scorched(2, "coals"),
};
