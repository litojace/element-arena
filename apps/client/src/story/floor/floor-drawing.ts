/**
 * What a floor game draws and sounds that belongs to no one body: its
 * Keepers, its spots, its cues. One file a game, listed in floor-drawings.ts, drawn from
 * the snapshot once a frame.
 */
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import type { HeldSound } from "../../sounds/held-sound";
import type { SoundId } from "../../sounds/sound-files";
import type { ComicAudio } from "../comic/comic-sounds";
import type { StoryWord } from "./story-word";

export interface FloorAudio extends ComicAudio {
  hold(sound: SoundId, volume?: number): HeldSound | undefined;
}

export interface FloorFrame {
  scene: Phaser.Scene;
  fx: Fx;
  state: Snapshot;
  /** You, as you are drawn. */
  you: { x: number; y: number; angle: number } | undefined;
  /** The room's time as it plays your inputs (s): what asks you to move is drawn at it. */
  time: number;
  /** The scene's own clock (s). */
  clock: number;
  /** A layer at a depth among the fighters, cleared each frame. */
  layerAt: (key: string, groundY: number) => Phaser.GameObjects.Graphics;
  /** The depth of what stands at a ground y. */
  depthOf: (groundY: number) => number;
  /** Where someone of the snapshot is drawn. */
  drawnAt: (id: string) => { x: number; y: number } | undefined;
  reduced: boolean;
  /** Letter a word over the fight, once. */
  word: (word: StoryWord) => void;
  /** What its sounds play through: the game's AudioManager. */
  audio: FloorAudio;
}

export interface FloorDrawing {
  /** Make its art for this scene, behind the loading screen; once is enough. */
  prepare(scene: Phaser.Scene): void;
  /** How many pieces of it are still to come: the loading screen holds for them. */
  waitsFor(scene: Phaser.Scene): number;
  draw(frame: FloorFrame): void;
}
