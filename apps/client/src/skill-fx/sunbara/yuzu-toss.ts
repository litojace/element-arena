import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { shotLayer } from "../../fx-bits/aimed";
import { TAU, ease, hash, type Follow, type G, type Shot } from "../../fx-kits";
import { landmark } from "../../fx-bits/landmarks";
import { floorEdge, struckEdge } from "../../ultimate-fx/floor-edge";
import { rounded } from "../../ultimate-fx/rounded";
import { footShade } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { fruitTones, juice, yuzu, yuzuWedge } from "./yuzu";

/**
 * Sunbara · Yuzu Toss: the yuzu off its head, rolling through the air and
 * dripping juice. It bursts into wedges that fly out as far as it hits, in a
 * splash of juice on the floor.
 */
const SIZE = 19,
  /** How far it flies before it is down from the head to its own line. */
  DOWN = 130;

function flying(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    layer = shotLayer(fx, pr),
    tones = fruitTones(pr.color),
    way = Math.atan2(pr.vy, pr.vx),
    flown = pr.ability.range - pr.remaining,
    head = landmark(fx.follow(pr.owner), "sunbara", "yuzu"),
    down = (1 - Math.min(1, flown / DOWN)) ** 2,
    y = pr.y - 4 + (head ? Math.min(0, head.y - pr.y) * down : 0),
    rolls = Math.cos(way) < 0 ? -1 : 1;
  footShade(fx, pr.x, pr.y + 20, 34, 1);
  fx.glow(pr.x, y, 36, pr.color, 0.55);
  // Juice strung out behind it.
  for (let i = 4; i >= 1; i--) {
    const back = SIZE * 0.7 + i * 12;
    if (back > flown + SIZE) continue;
    const px = pr.x - Math.cos(way) * back,
      py = y - Math.sin(way) * back + 1.2 * i + 2 * Math.sin(i * 2 + pr.id),
      r = 7 - i * 1.2;
    layer.fillStyle(tones.ink, 0.8).fillCircle(px, py, r + 1.4);
    layer.fillStyle(tones.juice, 1).fillCircle(px, py, r);
  }
  yuzu(
    layer,
    pr.x,
    y,
    SIZE,
    fx.reduced ? 0 : (rolls * now) / 95 + pr.id,
    tones,
  );
}

const BURSTS = 620,
  WEDGES = 7;
function bursts(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = fruitTones(color),
    r = a.explosion ?? 80,
    seed = Math.round(x + y * 3),
    // The puddle's own edge: fingers of juice, none past the true area.
    splash = rounded(
      Array.from({ length: 22 }, (_, i) => {
        const at = (i / 22) * TAU,
          far = r * (i % 2 ? 0.6 : 0.8 + 0.16 * hash(seed + i));
        return { x: Math.cos(at) * far, y: Math.sin(at) * far };
      }),
    );
  fx.shake(110, 0.003);
  shot(BURSTS, (k) => {
    const out = fx.reduced ? 1 : ease(smoothstep(0, 0.35, k)),
      left = smoothstep(0, 0.05, k) * (1 - smoothstep(0.5, 1, k)),
      floor = splash.map((p) => ({ x: x + p.x * out, y: y + p.y * out }));
    fx.essential(() => {
      fx.ground
        .fillStyle(tones.flesh, 0.6 * left)
        .fillPoints(floor, true)
        .lineStyle(3, tones.shade, 0.8 * left)
        .strokePoints(floor, true, true);
      floorEdge(
        fx,
        x,
        y,
        r,
        { width: 3, color: tones.lit, ink: tones.ink },
        smoothstep(0, 0.04, k) * struckEdge((k * BURSTS) / 1000),
      );
    });
    fx.glow(x, y, r * 0.7, color, 0.7 * fadeInOut(k, 0.05, 0.7));
    juice(fx.solid, x, y, r * 0.95, fx.lavish ? 12 : 6, seed, k, tones, left);
    for (let i = 0; i < WEDGES; i++) {
      const way = ((i + 0.4 * hash(seed + i)) / WEDGES) * TAU,
        far = r * 0.74 * out,
        px = x + Math.cos(way) * far,
        ground = y + Math.sin(way) * far,
        high = fx.reduced ? 0 : 40 * Math.sin(Math.PI * Math.min(1, k / 0.6));
      yuzuWedge(
        // Those behind the fighters there stay behind them.
        fx.stand(ground, { x: px, up: high }),
        px,
        ground - high,
        15,
        way - Math.PI / 2 + (fx.reduced ? 0 : 7 * (1 - Math.min(1, k / 0.6))),
        tones,
        left,
      );
    }
  });
}

/** Tossed: the fruit hops off its head with a shake of leaves. */
const TOSSES = 220;
function tossed(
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
    tones = fruitTones(color);
  shot(TOSSES, (k) => {
    const head = landmark(at, "sunbara", "yuzu") ?? { x, y: y - 38 };
    fx.glow(head.x, head.y, 34, color, 0.6 * fadeInOut(k, 0.15, 0.6));
    juice(fx.solid, head.x, head.y, 26, 5, 3, k, tones, fadeInOut(k, 0.1, 0.5));
  });
}

/** Juice runs off whoever it splashed. */
const RUNS = 380;
function splashed(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = fruitTones(color);
  shot(RUNS, (k) => {
    const me = at?.() ?? { x, y };
    juice(
      fx.solid,
      me.x,
      me.y + 4,
      24,
      5,
      11,
      k,
      tones,
      fadeInOut(k, 0.08, 0.4),
    );
  });
}

export const yuzuToss: MoveFx = {
  cast: tossed,
  projectile: flying,
  impact: bursts,
  hit: splashed,
};
