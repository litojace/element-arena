import type Phaser from "phaser";
import type { Zone } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, lifeOf, shotOn, type G } from "../../fx-kits";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import type { MoveFx } from "../move";
import { paralysed } from "./paralysed";
import { drawRod } from "./rod";
import { flick } from "./spark-dart";

/**
 * Voltkit · Lightning Rod: a copper rod that stands up out of its three-legged
 * foot where Voltkit points, and folds back into it when its time is over.
 * The current that runs to it is drawn with Voltkit (rod-line.ts).
 */
const RISES = 0.13,
  /** ms to fold away. */
  FOLDS = 300;

const planted = drawnMemory<Zone, true>(
  (z) => `rod${z.id}`,
  (z, scene) => {
    clink(scene, z);
    return true;
  },
  (scene, z) => {
    const fx = fxFor(scene);
    shotOn(scene)(FOLDS, (k) =>
      drawRod(fx, z.x, z.y, 1 - ease(k), 1 - smoothstep(0.55, 1, k)),
    );
  },
);

/** The foot bites into the floor. */
function clink(scene: Phaser.Scene, z: Zone) {
  const fx = fxFor(scene);
  fx.burst({
    x: z.x,
    y: z.y,
    z: 3,
    count: 6,
    kind: "debris",
    color: [0x6d6884, 0x4a4660],
    speed: [50, 140],
    up: [80, 200],
    life: [0.35, 0.6],
    size: [1.8, 3],
    grav: 1100,
    bounce: 0.3,
  });
}

function zone(g: G, z: Zone, progress: number) {
  planted.of(g.scene, z);
  const fx = fxFor(g.scene),
    age =
      lifeOf(z, progress) *
      (z.until - (z.born ?? z.until - z.ability.duration)),
    up = ease(Math.min(1, age / RISES));
  drawRod(fx, z.x, z.y, 0.2 + 0.8 * up, smoothstep(-0.03, 0.05, age));
}

export const lightningRod: MoveFx = {
  cast: flick,
  zone,
  hit: paralysed(340),
};
