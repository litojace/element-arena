/**
 * A body in a story fight that isn't a champion (a `Fighter` with `body`:
 * packages/shared/src/index.ts): it is drawn by its own file, listed in
 * bodies.ts, from the snapshot, never as a fighter's rig.
 */
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import type { StoryWord } from "../floor/story-word";

export interface BodyFrame {
  fx: Fx;
  state: Snapshot;
  body: Fighter;
  /** Where it is drawn this frame, and which way it looks. */
  x: number;
  y: number;
  angle: number;
  /** The room's time this frame shows it at (s). */
  time: number;
  /** The scene's own clock (s): breathing, blinking. */
  clock: number;
  /** A layer at a depth among the fighters, cleared each frame. */
  layerAt: (key: string, groundY: number) => Phaser.GameObjects.Graphics;
  /** The layer of the ground's own marks (shadows, rings). */
  ground: Phaser.GameObjects.Graphics;
  reduced: boolean;
  /** Letter a word over the fight, once. */
  word: (word: StoryWord) => void;
}

export interface BodyDrawing {
  /** Make its art for this scene, behind the loading screen; once is enough. */
  prepare(scene: Phaser.Scene, state: Snapshot): void;
  /** Its art is made, or can't be (then it is drawn as a plain shape). */
  ready(scene: Phaser.Scene, state: Snapshot): boolean;
  draw(frame: BodyFrame): void;
}
