import type Phaser from "phaser";
import { fxFor, type Fx } from "./fx-engine";
import { ease, type FxKit, type Shot } from "./fx-kits";
import { moonHop } from "./skill-fx/astrabun/moon-hop";
import { moonLands, moonWindup } from "./ultimate-fx/full-moon";
import { mazeWindup, mindMaze } from "./ultimate-fx/mind-maze";

/**
 * What the psychic element shares: the two ultimates' moments, and the blow
 * of a move without its own (space bends: rings split into cyan and pink
 * edges like light through a lens, and motes hang weightless).
 */
const PINK = 0xff9de2;
const CYAN = 0x9ff3ff;
const INK = 0x2a1446;

/** A ring with a chromatic split: cyan inside, pink outside, white heart. */
function lensRing(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  alpha: number,
  width = 4,
  squash = 0.82,
  onFloor = false,
) {
  if (r <= 1 || alpha <= 0) return;
  const g = onFloor ? fx.floor : fx.g;
  (onFloor ? fx.floorSolid : fx.solid)
    .lineStyle(width * 1.6, INK, 0.28 * alpha)
    .strokeEllipse(x, y, r * 2, r * 2 * squash);
  g.lineStyle(width, CYAN, 0.5 * alpha).strokeEllipse(
    x,
    y,
    (r - 2) * 2,
    (r - 2) * 2 * squash,
  );
  g.lineStyle(width, PINK, 0.5 * alpha).strokeEllipse(
    x,
    y,
    (r + 2) * 2,
    (r + 2) * 2 * squash,
  );
  g.lineStyle(Math.max(1, width * 0.45), color, 0.9 * alpha).strokeEllipse(
    x,
    y,
    r * 2,
    r * 2 * squash,
  );
}
const floatMotes = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number,
  spread = 30,
) =>
  fx.burst({
    x,
    y,
    z: 10,
    count: n,
    kind: "mote",
    color: [color, PINK, CYAN],
    speed: [10, spread],
    up: [20, 70],
    life: [0.6, 1.2],
    size: [1, 2],
    drag: 2.5,
  });

function psychicHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    cy = y - 16;
  floatMotes(fx, x, y, 6, color, 40);
  shot(fx.reduced ? 160 : 380, (k) => {
    lensRing(fx, x, cy, 10 + ease(k) * 34, color, 1 - k, 3, 1);
    if (k > 0.2)
      lensRing(fx, x, cy, 6 + ease((k - 0.2) / 0.8) * 22, color, 1 - k, 2, 1);
    fx.glow(x, cy, 30 * (1 - k * 0.5), color, 0.7 * (1 - k));
  });
}

export const psychicKit: FxKit = {
  zone: { "mind-maze": mindMaze },
  windup: { "mind-maze": mazeWindup, "full-moon": moonWindup },
  // It leaves for the moon as it hops: off a new moon.
  cast: { "full-moon": moonHop.cast! },
  impact: { "full-moon": moonLands },
  hit: { psychic: psychicHit },
};
