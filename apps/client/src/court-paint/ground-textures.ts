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

/**
 * The loading screen's safety net (groundStalled): how long a ground may go
 * with nothing asked, painted or added before the loading screen stops
 * waiting for it (ms). A frame that paints a floor on a phone at a quarter
 * of the CPU takes about 1 s; four with no progress at all means no frame
 * is coming (a stopped loop) or a picture never finishes.
 */
export const GROUND_STALL_MS = 4000;

/** What a ground is painted from (a modeled court's pictures). */
export interface PaintedFrom {
  /** Is it all here? Asked for if not; it comes, or gives up by itself. */
  here(): boolean;
  /** The ground is painted: nothing needs it any more. */
  drop(): void;
}

/** A picture and the canvas it is painted on. */
interface Painting {
  job: PaintJob;
  canvas: HTMLCanvasElement;
}

export class GroundTextures {
  /** Asked for and not yet a texture, in the order asked. */
  private queue: PaintJob[] = [];
  /** Painted, waiting for a frame to be added. */
  private painted: Painting[] = [];
  /** Pictures that failed to paint: not asked for again in this scene. */
  private failed = new Set<string>();
  /** When a picture was last asked for, painted or added (ms, `clock`). */
  private movedAt: number;
  /** The ground the loading screen waits for (stalled), since `movedAt`. */
  private waitingFor: string | undefined;
  /** …and gave up waiting for. */
  private gaveUpOn: string | undefined;

  constructor(
    private textures: Phaser.Textures.TextureManager,
    /** Canvas pixels per world px of each texture, by key (ArenaScene.floorScale). */
    private scale: Map<string, number>,
    /** What the court on show still waits for (ArenaScene.floorPending). */
    private pending: Set<string>,
    private clock: () => number = () => performance.now(),
  ) {
    this.movedAt = clock();
  }

  /**
   * Are all these pictures textures yet? Those that aren't are asked for
   * (once) and stay in `pending` until they are. One that failed to paint
   * counts as done (its error is logged): the court shows without it rather
   * than never. What they are painted `from` comes first, and the ground
   * isn't stalled meanwhile (it gives up by itself, art/picture-download.ts).
   */
  ready(jobs: readonly PaintJob[], from?: PaintedFrom) {
    const waited = this.pending.size > 0;
    this.pending.clear();
    const lacking = jobs.filter((job) => this.lacks(job));
    for (const job of lacking) this.pending.add(paintJobKey(job));
    if (!lacking.length) {
      from?.drop();
      return true;
    }
    const comes = !!from && !from.here();
    if (!comes) for (const job of lacking) this.ask(job);
    // A new wait starts now (stalled), even for pictures asked for earlier.
    if (!waited || comes) this.waits();
    return false;
  }

  private lacks(job: PaintJob) {
    const key = paintJobKey(job);
    return !this.textures.exists(key) && !this.failed.has(key);
  }

  /**
   * Paint a coming ground's picture ahead (the Spire's next boss floor, while
   * its stairs are open): asked again each frame until it says it is done.
   * Nothing on show waits for it, but it waits for what it is painted `from`:
   * painted sooner, it would keep its model's plain color for the whole fight.
   */
  ahead(job: PaintJob, from?: PaintedFrom) {
    if (!this.lacks(job)) {
      from?.drop();
      return true;
    }
    if (!from || from.here()) this.ask(job);
    return false;
  }

  /** What the ground is made from is still coming, and gives up by itself:
   * the loading screen goes on waiting (stalled). */
  waits() {
    this.movedAt = this.clock();
  }

  /** Paint this picture in a coming frame, waiting for nothing. */
  ask(job: PaintJob) {
    const key = paintJobKey(job);
    if (this.textures.exists(key)) return;
    if (this.queue.some((j) => paintJobKey(j) === key)) return;
    if (this.painted.some((p) => paintJobKey(p.job) === key)) return;
    this.queue.push(job);
    this.movedAt = this.clock();
  }

  /**
   * Whether the loading screen stops waiting for the ground `wanted` (the
   * ground the battle wants on show, `context` saying whose): once nothing
   * was asked for, painted or added for GROUND_STALL_MS since it was first
   * wanted. A player is never left on "Loading the arena" by a ground that
   * stopped; the court then comes in when frames do. Logged once, and true
   * for that ground from then on, so "I'm ready" never closes again under
   * a finger.
   */
  stalled(wanted: string, context = "") {
    if (wanted !== this.waitingFor) {
      this.waitingFor = wanted;
      this.gaveUpOn = undefined;
      this.movedAt = this.clock();
      return false;
    }
    if (this.gaveUpOn === wanted) return true;
    const idle = this.clock() - this.movedAt;
    if (idle < GROUND_STALL_MS) return false;
    this.gaveUpOn = wanted;
    console.warn(
      `court-paint: ${wanted}${context} made no progress for ${Math.round(idle)} ms, still waiting for ${[...this.pending].join(", ") || "a frame to ask for its pictures"}; the loading screen lets go`,
    );
    return true;
  }

  /**
   * This frame's share: add a picture painted in an earlier frame, else
   * paint the next one asked for. A picture finished with budget left is added at once (a
   * block, the stands), else in the next frame (a floor: its painting and
   * its upload never share a frame). Then go on while the frame has budget
   * left.
   */
  step(frameMs: number, now = () => performance.now()) {
    const start = now(),
      budget = groundBudget(frameMs);
    for (;;) {
      const painted = this.painted.shift();
      if (painted) this.add(painted.job, painted.canvas);
      else {
        const painting = this.begin();
        if (!painting) return;
        if (this.paint(painting)) {
          if (now() - start < budget) this.add(painting.job, painting.canvas);
          else {
            this.painted.push(painting);
            return;
          }
        }
      }
      if (now() - start >= budget) return;
    }
  }

  /** The next picture asked for that isn't a texture yet, its canvas empty. */
  private begin(): Painting | undefined {
    for (let job = this.queue.shift(); job; job = this.queue.shift()) {
      if (this.textures.exists(paintJobKey(job))) continue;
      const { width, height } = paintJobSize(job);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      // Raid floors say which artwork they are (the tests read it).
      if (job.kind === "floor" && isRaidArtwork(job.id))
        canvas.dataset.raidArtwork = job.id;
      return { job, canvas };
    }
    return undefined;
  }

  /** Paint a picture: whether it is there to add. One that fails has its
   * canvas emptied, and its error logged. */
  private paint({ job, canvas }: Painting) {
    try {
      paintJob(canvas.getContext("2d")!, job);
      this.movedAt = this.clock();
      return true;
    } catch (error) {
      const key = paintJobKey(job);
      this.failed.add(key);
      this.pending.delete(key);
      release(canvas);
      console.error(
        `court-paint: ${key} failed to paint (${job.kind}): ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  }

  private add(job: PaintJob, canvas: HTMLCanvasElement) {
    const key = paintJobKey(job);
    if (this.textures.exists(key)) return release(canvas);
    this.scale.set(key, paintJobDensity(job));
    addCanvasTexture(this.textures, key, canvas);
    this.pending.delete(key);
    this.movedAt = this.clock();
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
