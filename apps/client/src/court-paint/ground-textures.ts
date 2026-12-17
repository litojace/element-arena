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
 * each waits in a queue and a frame paints it on the page and adds it as a
 * texture, taking on more only while it has budget left (groundBudget): a
 * floor has its painting and its upload in frames of their own.
 * The scene's `pending` set (ArenaScene.floorPending) holds what the court
 * on show still waits for: the loading screen waits for it to empty
 * (arenaLoading).
 *
 * On the page's own <canvas>, as before: an OffscreenCanvas (a worker's)
 * never antialiases a clip, and the court painters clip hundreds of times.
 */
/** The least a frame gives to the ground after its first picture (ms): a long task's threshold. */
export const GROUND_MS_MIN = 50;
/** The share of the frame before's real time it gives otherwise. */
export const GROUND_SHARE = 0.5;
/** The longest frame time that share is taken of (ms). */
export const GROUND_FRAME_MS_MAX = 1000;

/**
 * How long a frame goes on painting and adding pictures after its first,
 * from the time the frame before really took (ms; 0: there was none). A
 * phone at a quarter of the CPU (frames of about 120 ms) gives 60 ms, so its
 * small pictures share frames and a floor has a frame to itself; a renderer
 * drawing a frame a second (CI's) gives half a second, so a court is in
 * after a handful of frames rather than two dozen.
 */
export function groundBudget(frameMs: number) {
  return Math.max(
    GROUND_MS_MIN,
    GROUND_SHARE * Math.min(GROUND_FRAME_MS_MAX, frameMs),
  );
}

export class GroundTextures {
  /** Asked for and not yet a texture, in the order asked. */
  private queue: PaintJob[] = [];
  /** Painted, waiting for a frame to be added. */
  private painted: { job: PaintJob; canvas: HTMLCanvasElement }[] = [];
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
    if (this.queue.some((j) => paintJobKey(j) === key)) return;
    if (this.painted.some((p) => paintJobKey(p.job) === key)) return;
    this.queue.push(job);
  }

  /**
   * This frame's share: add a picture painted in an earlier frame, else
   * paint the next one asked for and add it at once if the frame has budget
   * left (a block, the stands), or in the next frame if its painting spent
   * it (a floor: its painting and its upload never share a frame). Then go
   * on while the frame has budget left.
   */
  step(frameMs: number, now = () => performance.now()) {
    const start = now(),
      budget = groundBudget(frameMs);
    for (;;) {
      const painted = this.painted.shift();
      if (painted) this.add(painted.job, painted.canvas);
      else {
        const job = this.queue.shift();
        if (!job) return;
        const canvas = this.paint(job);
        if (canvas && now() - start < budget) this.add(job, canvas);
        else if (canvas) {
          this.painted.push({ job, canvas });
          return;
        }
      }
      if (now() - start >= budget) return;
    }
  }

  private paint(job: PaintJob) {
    const key = paintJobKey(job);
    if (this.textures.exists(key)) return undefined;
    try {
      const { width, height } = paintJobSize(job);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      paintJob(canvas.getContext("2d")!, job);
      // Raid floors say which artwork they are (the tests read it).
      if (job.kind === "floor" && isRaidArtwork(job.id))
        canvas.dataset.raidArtwork = job.id;
      return canvas;
    } catch (error) {
      this.failed.add(key);
      this.pending.delete(key);
      console.error(
        `court-paint: ${key} failed to paint (${job.kind}): ${error instanceof Error ? error.message : String(error)}`,
      );
      return undefined;
    }
  }

  private add(job: PaintJob, canvas: HTMLCanvasElement) {
    const key = paintJobKey(job);
    if (this.textures.exists(key)) return release(canvas);
    this.scale.set(key, paintJobDensity(job));
    addCanvasTexture(this.textures, key, canvas);
    this.pending.delete(key);
  }

  /** The scene is going: drop what is still asked for or painted. */
  destroy() {
    for (const { canvas } of this.painted) release(canvas);
    this.painted = [];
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
