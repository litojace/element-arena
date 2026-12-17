import type Phaser from "phaser";
import {
  isRaidArtwork,
  paintJobDensity,
  paintJobKey,
  type PaintJob,
} from "./jobs";
import { paintPool, type PaintedPicture } from "./paint-pool";

/**
 * A battle scene's ground pictures as textures (docs/match-preload.md, "The
 * court is painted off the frame"). Asked for, each is painted off the
 * frame (paint-pool.ts), then added as a texture at most one a frame, so
 * no frame pays for more than one GPU upload. The scene's `pending` set
 * (ArenaScene.floorPending) holds what the court on show still waits for:
 * the loading screen waits for it to empty (arenaLoading).
 */
export class GroundTextures {
  /** Asked for and not yet a texture, by key. */
  private asked = new Map<string, PaintJob>();
  /** Painted, waiting for their frame to be added. */
  private painted: { job: PaintJob; picture: PaintedPicture }[] = [];
  private gone = false;

  constructor(
    private textures: Phaser.Textures.TextureManager,
    /** Canvas pixels per world px of each texture, by key (ArenaScene.floorScale). */
    private scale: Map<string, number>,
    /** What the court on show still waits for (ArenaScene.floorPending). */
    private pending: Set<string>,
  ) {}

  /**
   * Are all these pictures textures yet? Those that aren't are asked for
   * (once) and stay in `pending` until they are.
   */
  ready(jobs: readonly PaintJob[]) {
    this.pending.clear();
    for (const job of jobs) {
      const key = paintJobKey(job);
      if (this.textures.exists(key)) continue;
      this.pending.add(key);
      this.ask(job);
    }
    return this.pending.size === 0;
  }

  /** Paint this picture ahead (the Spire's next floor), waiting for nothing. */
  ask(job: PaintJob) {
    const key = paintJobKey(job);
    if (this.asked.has(key) || this.textures.exists(key)) return;
    this.asked.set(key, job);
    paintPool.paint(job).then(
      (picture) => {
        if (this.gone || this.asked.get(key) !== job) {
          release(picture);
          return;
        }
        this.painted.push({ job, picture });
      },
      (error: unknown) => {
        // Painted on the page too and still failed: say so, and ask again
        // the next time this picture is wanted.
        console.error(error);
        if (this.asked.get(key) === job) this.asked.delete(key);
      },
    );
  }

  /** Add the next painted picture as a texture: one a frame. */
  addOne() {
    const next = this.painted.shift();
    if (!next) return;
    const { job, picture } = next;
    const key = paintJobKey(job);
    this.asked.delete(key);
    if (this.textures.exists(key)) {
      release(picture);
      return;
    }
    this.scale.set(key, paintJobDensity(job));
    // Raid floors say which artwork they are (the tests read it).
    if (job.kind === "floor" && isRaidArtwork(job.id))
      markArtwork(picture, job.id);
    this.textures.addImage(key, picture as unknown as HTMLImageElement);
    this.pending.delete(key);
  }

  /** The scene is going: drop what is still on its way. */
  destroy() {
    this.gone = true;
    for (const { picture } of this.painted) release(picture);
    this.painted = [];
    this.asked.clear();
  }
}

/**
 * Give a picture's memory back now (a phone can't wait for a collection):
 * an ImageBitmap is closed, a canvas emptied.
 */
export function release(picture: unknown) {
  if (typeof ImageBitmap === "function" && picture instanceof ImageBitmap)
    picture.close();
  else if (picture instanceof HTMLCanvasElement)
    picture.width = picture.height = 0;
}

/**
 * The artwork a raid floor's picture shows, as `dataset.raidArtwork` (as a
 * floor canvas carried it before the worker): the visual tests read it off
 * the floor's texture source.
 */
function markArtwork(picture: PaintedPicture, id: string) {
  if (picture instanceof HTMLCanvasElement) picture.dataset.raidArtwork = id;
  else
    Object.defineProperty(picture, "dataset", {
      value: { raidArtwork: id },
      configurable: true,
    });
}
