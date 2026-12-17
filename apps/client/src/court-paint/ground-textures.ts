import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";
import {
  isRaidArtwork,
  paintJob,
  paintJobDensity,
  paintJobKey,
  paintJobSize,
  type PaintJob,
} from "./jobs";

/**
 * A battle scene's ground pictures, painted across frames
 * (docs/match-preload.md, "The court is painted across frames"). Asked for,
 * each waits in a queue; each frame paints one on the page and adds it as a
 * texture, so no frame paints or uploads more than one. The scene's
 * `pending` set (ArenaScene.floorPending) holds what the court on show
 * still waits for: the loading screen waits for it to empty (arenaLoading).
 *
 * On the page's own <canvas>, as before: an OffscreenCanvas (a worker's)
 * never antialiases a clip, and the court painters clip hundreds of times.
 */
export class GroundTextures {
  /** Asked for and not yet a texture, in the order asked. */
  private queue: PaintJob[] = [];
  /** Pictures that failed to paint: not asked for again in this scene. */
  private failed = new Set<string>();

  constructor(
    private textures: Phaser.Textures.TextureManager,
    /** Canvas pixels per world px of each texture, by key (ArenaScene.floorScale). */
    private scale: Map<string, number>,
    /** What the court on show still waits for (ArenaScene.floorPending). */
    private pending: Set<string>,
  ) {}

  /**
   * Are all these pictures textures yet? Those that aren't are asked for
   * (once) and stay in `pending` until they are. One that failed to paint
   * counts as done (its error is logged): the court shows without it rather
   * than never.
   */
  ready(jobs: readonly PaintJob[]) {
    this.pending.clear();
    for (const job of jobs) {
      const key = paintJobKey(job);
      if (this.textures.exists(key) || this.failed.has(key)) continue;
      this.pending.add(key);
      this.ask(job);
    }
    return this.pending.size === 0;
  }

  /** Paint this picture in a coming frame (the Spire's next floor), waiting for nothing. */
  ask(job: PaintJob) {
    const key = paintJobKey(job);
    if (this.textures.exists(key)) return;
    if (this.queue.some((queued) => paintJobKey(queued) === key)) return;
    this.queue.push(job);
  }

  /** This frame's picture: paint the next one asked for and add it as a texture. */
  paintOne() {
    const job = this.queue.shift();
    if (!job) return;
    const key = paintJobKey(job);
    if (this.textures.exists(key)) return;
    try {
      const { width, height } = paintJobSize(job);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      paintJob(canvas.getContext("2d")!, job);
      // Raid floors say which artwork they are (the tests read it).
      if (job.kind === "floor" && isRaidArtwork(job.id))
        canvas.dataset.raidArtwork = job.id;
      this.scale.set(key, paintJobDensity(job));
      addCanvasTexture(this.textures, key, canvas);
    } catch (error) {
      this.failed.add(key);
      console.error(
        `court-paint: ${key} failed to paint (${job.kind}): ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    this.pending.delete(key);
  }

  /** The scene is going: drop what is still asked for. */
  destroy() {
    this.queue = [];
  }
}

/**
 * Give a picture's memory back now (a phone can't wait for a collection):
 * a canvas emptied.
 */
export function release(picture: unknown) {
  if (picture instanceof HTMLCanvasElement) picture.width = picture.height = 0;
}
