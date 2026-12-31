import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { shotLayer } from "../../fx-bits/aimed";
import { TAU, ease, hash, type Follow, type G, type Shot } from "../../fx-kits";
import { mothWings, type WingLook } from "../../ultimate-fx/moth-wings";
import { footShade, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { mothLook } from "./moth-look";

/**
 * Lumoth · Wing Dust: one beat of its wings, and the dust that comes off them
 * flies on as five small moths of powder, a trail of it sifting down behind.
 * Each goes up in a puff on what it meets.
 */
const SPAN = 17,
  TRAIL = 5;

interface Head extends Pt {
  r: number;
  gold: boolean;
}
/** A cloud of powder, one body: its shade, then its colour, then the light on
 * its upper left, so its heads run into each other and none is a ball. */
function cloud(g: G, heads: Head[], look: WingLook, alpha: number) {
  for (const [shift, grow, tint] of [
    [1.5, 1.14, "ink"],
    [0, 1, "body"],
    [-0.16, 0.66, "light"],
  ] as const)
    for (const h of heads) {
      const tone = h.gold ? look.gold : look.wing;
      g.fillStyle(
        tint === "body" ? tone : mixColour(tone, look[tint], 0.5),
        alpha,
      ).fillCircle(
        h.x + (tint === "light" ? shift * h.r : 0),
        h.y + (tint === "light" ? shift * h.r : shift),
        h.r * grow,
      );
    }
}

function moth(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    layer = shotLayer(fx, pr),
    look = mothLook(pr.color),
    way = Math.atan2(pr.vy, pr.vx),
    flown = pr.ability.range - pr.remaining,
    beat = fx.reduced ? 0.8 : Math.abs(Math.cos(now / 55 + pr.id * 1.3)),
    [cos, sin] = [Math.cos(way), Math.sin(way)];
  footShade(fx, pr.x, pr.y + 20, 20, 0.7);
  // Powder hanging in the air it has flown through.
  for (let i = TRAIL; i >= 1; i--) {
    const back = 9 + i * 11;
    if (back > flown) continue;
    layer
      .fillStyle(i % 2 ? look.gold : look.wing, 0.75 * (1 - i / (TRAIL + 1)))
      .fillCircle(
        pr.x - cos * back + sin * 3 * Math.sin(i * 2.1 + pr.id),
        pr.y - sin * back - cos * 3 * Math.sin(i * 2.1 + pr.id) + i * 0.8,
        5.4 - i * 0.6,
      );
  }
  fx.glow(pr.x, pr.y, 22, pr.color, 0.4);
  mothWings(
    layer,
    pr.x,
    pr.y,
    SPAN,
    0.4 + 0.6 * beat,
    look,
    1,
    1,
    way + Math.PI / 2,
  );
  body(layer, pr.x, pr.y, way, look);
}
/** Its body along its flight, gold and furry. */
export function body(g: G, x: number, y: number, way: number, look: WingLook) {
  const [cos, sin] = [Math.cos(way), Math.sin(way)];
  for (const [wide, tone] of [
    [6.4, look.ink],
    [3.4, look.gold],
  ])
    g.lineStyle(wide, tone, 1).lineBetween(
      x - cos * 6,
      y - sin * 6,
      x + cos * 6,
      y + sin * 6,
    );
}

const PUFFS = 420;
function bursts(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    look = mothLook(color),
    seed = Math.round(x * 3 + y),
    n = fx.lavish ? 6 : 4;
  shot(PUFFS, (k) => {
    const alpha = fadeInOut(k, 0.06, 0.6);
    const heads = Array.from({ length: n }, (_, i): Head => {
      const way = ((i + 0.5 * hash(seed + i)) / n) * TAU,
        far = 4 + 13 * ease(k);
      return {
        x: x + Math.cos(way) * far,
        y: y + Math.sin(way) * far * 0.8 + 7 * k * k,
        r: 8 + 4 * hash(seed + i * 3),
        gold: i % 3 === 0,
      };
    });
    cloud(fx.solid, heads, look, 0.9 * alpha);
    // The grains it is made of, flung out and sinking.
    for (let i = 0; i < n * 2; i++) {
      const way = 2.4 * i + seed,
        far = 14 + 26 * ease(k) * (0.6 + 0.4 * hash(seed + i));
      fx.solid
        .fillStyle(i % 2 ? look.gold : look.light, alpha)
        .fillCircle(
          x + Math.cos(way) * far,
          y + Math.sin(way) * far * 0.8 + 16 * k * k,
          1.8,
        );
    }
  });
}

/** The beat that shakes it loose: its wings in powder, down and through. */
const BEATS = 260;
function beats(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    look = mothLook(color);
  shot(BEATS, (k) => {
    const me = at?.() ?? { x, y };
    wingBeat(fx, me.x, me.y, k, look);
  });
}
function wingBeat(fx: Fx, x: number, y: number, k: number, look: WingLook) {
  mothWings(
    fx.stand(y - 2),
    x,
    y - 6,
    44 + 16 * ease(k),
    fx.reduced ? 1 : 0.35 + 0.65 * smoothstep(0, 0.45, k),
    look,
    0.9 * fadeInOut(k, 0.12, 0.6),
  );
}

export const wingDust: MoveFx = {
  cast: beats,
  projectile: moth,
  impact: bursts,
  hit: drawnByImpact,
};
