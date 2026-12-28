/**
 * A body in a story fight that isn't a champion (a `Fighter` with `body`:
 * packages/shared/src/index.ts): it is drawn by its own file, listed in
 * bodies.ts, from the snapshot, never as a fighter's rig.
 */
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { LayerAt } from "../../raid-layers";

export interface BodyFrame {
  state: Snapshot;
  body: Fighter;
  /** Where it is drawn this frame. */
  x: number;
  y: number;
  /** The room's time this frame shows it at (s). */
  time: number;
  /** A layer at a depth among the fighters, cleared each frame. */
  layerAt: LayerAt;
  reduced: boolean;
}

export interface BodyDrawing {
  /** Make its art for this scene, behind the loading screen; once is enough. */
  prepare(scene: Phaser.Scene, state: Snapshot): void;
  /** Its art is made. */
  ready(scene: Phaser.Scene, state: Snapshot): boolean;
  draw(frame: BodyFrame): void;
}
