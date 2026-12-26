import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  shotOn,
  type Follow,
  type G,
  type Shot,
} from "../../fx-kits";
import { burr, huskQuarter } from "../../ultimate-fx/burr";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { fireTones, type FireTones } from "../../fire/tones";
import { flameTongue, flare } from "../../ultimate-fx/flames";
import { floorEdge } from "../../ultimate-fx/floor-edge";
import { SQ, footShade, onRing } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";
import { flicked, tailKindles, tailTip } from "./launch";
import { nutHalf } from "./nut-half";

/**
 * Pyranda · Chestnut Mortar: one spiny chestnut shot over the walls. Its
 * shadow grows where it comes down; there the burr cracks in two, the nut in
 * it is already roasted, and its halves hop out of a ring of fire.
 */
const SIZE = 16,
  HIGH = 380,
  /** After it lands: the fire is out in the first, all gone in the second (s). */
  BURNS = 0.42,
  LIES = 1.05;

/** Up off her tail and off the screen's top. */
const RISES = 340;
function lobbed(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    up = flicked(angle),
    from = tailTip(at, x, y);
  tailKindles(scene, x, y, angle, color, shot, at);
  if (fx.reduced) return;
  shot(RISES, (k) => {
    const far = 330 * k * (1.25 - 0.25 * k);
    if (k < 1)
      burr(
        fx.solid,
        from.x + Math.cos(up) * far,
        from.y + Math.sin(up) * far,
        // It swells off her tail, and is gone from sight high up.
        SIZE * 0.72 * smoothstep(0, 0.2, k),
        k * 9,
        0,
        1 - smoothstep(0.55, 1, k),
      );
  });
}

/** Where it lands: the true area, filling as it comes. */
function mark(fx: Fx, z: Zone, k: number, tones: FireTones, alpha: number) {
  fx.essential(() => {
    const g = fx.floorSolid,
      r = z.radius;
    g.fillStyle(tones.body, 0.13 * alpha).fillEllipse(
      z.x,
      z.y,
      r * 2,
      r * 2 * SQ,
      48,
    );
    g.fillStyle(tones.body, 0.2 * alpha).fillEllipse(
      z.x,
      z.y,
      r * 2 * k,
      r * 2 * k * SQ,
      48,
    );
    floorEdge(
      fx,
      z.x,
      z.y,
      r,
      { width: 3.5, color: tones.gold, ink: tones.ink },
      alpha,
    );
  });
}

function falling(fx: Fx, z: Zone, k: number, tones: FireTones) {
  const above = HIGH * (1 - k ** 1.9),
    x = z.x + 46 * (1 - k),
    y = z.y - 8 - above,
    g = fx.stand(z.y + 14);
  footShade(fx, z.x, z.y + 6, 12 + 34 * k * k, 0.4 + 0.6 * k);
  for (const [off, wide, tall] of [
    [-8, 7, 34],
    [8, 7, 30],
    [0, 11, 56],
  ])
    flameTongue(
      g,
      x + off,
      y - 7,
      wide,
      tall,
      fx.reduced ? off : k * 16 + off,
      1,
      { tones, seed: off },
    );
  burr(g, x, y, SIZE, z.id + (fx.reduced ? 0 : k * 7), 0.25 + 0.5 * k);
}

function land(scene: Phaser.Scene, z: Zone) {
  const fx = fxFor(scene),
    tones = fireTones(z.color, "coals"),
    r = z.radius,
    split = (hash(z.id) - 0.5) * 0.7,
    runs = fx.lavish ? 11 : 7;
  fx.shake(150, 0.004);
  fx.burst({
    x: z.x,
    y: z.y,
    z: 10,
    count: fx.lavish ? 12 : 6,
    kind: "ember",
    color: [tones.gold, tones.body, tones.pale],
    speed: [60, 210],
    up: [140, 340],
    life: [0.4, 0.8],
    size: [1.3, 2.3],
    grav: 420,
  });
  shotOn(scene)(LIES * 1000, (k) => {
    const t = k * LIES,
      burn = Math.min(1, t / BURNS),
      left = 1 - smoothstep(0.62, 1, k);
    mark(fx, z, 1, tones, 1 - smoothstep(0.35, 0.9, burn));
    fx.glow(z.x, z.y - 6, r * 0.6, tones.gold, 0.6 * (1 - burn), true);
    // The ring of fire runs out to the edge and is gone.
    if (burn < 1)
      for (let i = 0; i < runs; i++) {
        const way = ((i + 0.6 * hash(z.id + i)) / runs) * TAU,
          p = onRing(z.x, z.y, r * (0.24 + 0.62 * ease(burn)), way),
          { tall, alpha } = flare(burn, 0.12, 0.45);
        flameTongue(
          fx.stand(p.y),
          p.x,
          p.y + 4,
          11 * tall + 1,
          (34 + 18 * hash(z.id + i * 3)) * tall,
          fx.reduced ? i : burn * 6 + i * 1.7,
          alpha,
          { tones, blown: Math.cos(way) * 14 * tall, seed: i },
        );
      }
    // The burr in two, falling open to either side.
    const opens = fx.reduced ? 1 : smoothstep(0, 0.24, t),
      ash = smoothstep(0.35, 0.8, t);
    for (const side of [0, Math.PI]) {
      const way = split + side,
        foot = onRing(z.x, z.y + 6, 5 + 9 * opens, way);
      huskQuarter(
        fx.stand(foot.y - 4),
        foot.x,
        foot.y,
        32,
        way,
        1.25 * (1 - opens) + 0.12,
        ash,
        left,
      );
    }
    // And the roasted halves, hopping out of it.
    for (const side of [-1, 1]) {
      const hop = Math.min(1, t / 0.46),
        x = z.x + side * (8 + 34 * hop),
        high = fx.reduced ? 0 : 58 * 4 * hop * (1 - hop);
      footShade(fx, x, z.y + 18, 22, 0.8 * left);
      nutHalf(
        fx.stand(z.y + 14),
        x,
        z.y + 8 - high,
        11.5,
        side * (0.5 + (fx.reduced ? 0 : TAU * (1 - hop))),
        left,
      );
    }
  });
}

const mortars = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  () => ({ landed: false }),
  (scene, z, kept) => {
    if (!kept.landed) land(scene, z);
  },
);

function coming(g: G, z: Zone, progress: number) {
  const scene = g.scene,
    fx = fxFor(scene),
    kept = mortars.of(scene, z);
  if (kept.landed) return;
  const born = z.born ?? z.until - z.ability.duration,
    k = Math.min(
      1,
      (lifeOf(z, progress) * (z.until - born)) / (z.ability.tickDelay ?? 0.6),
    );
  if (k >= 1) {
    kept.landed = true;
    land(scene, z);
    return;
  }
  const tones = fireTones(z.color, "coals");
  mark(fx, z, k, tones, smoothstep(0, 0.1, k));
  falling(fx, z, k, tones);
}

export const chestnutMortar: MoveFx = {
  cast: lobbed,
  zone: coming,
  hit: scorched(3, "coals"),
};
