/**
 * The camera's answer to a blow: one short, smooth push of the picture that
 * eases back, in place of Phaser's shake.
 *
 * Phaser's shake puts the picture at a new random place every frame. On the
 * owner's Moto, at a steady 60 frames a second, that read as lag: "a light
 * jerking" when casting and when being hit (22 Dec 2026), and half the frames
 * after a hit in a real duel did jump. It also grew with the square of the
 * zoom, so High (2 canvas pixels per CSS pixel) shook about 2.6 times as
 * far as Low (1.25).
 *
 * What reads as a stutter is how far the picture moves between two frames,
 * so that is what is held: a bigger push takes longer to rise, never moves
 * faster. Reduce motion has none (the callers ask, as they always did).
 */
import type Phaser from "phaser";

export const CAMERA_PUSH = {
  /** A push's size for a shake's intensity (both fractions of the view's
   *  width): about how far Phaser's went at High. */
  perIntensity: 2,
  /** The largest push of a hit or a skill, in every mode and at every level. */
  live: 0.005,
  /** The largest of an ultimate's moment, a knockout or a boss's slam. */
  strong: 0.009,
  /** How long a `live` push takes to rise (ms); others in proportion. */
  riseMs: 60,
  /** The shortest rise (ms). */
  minRiseMs: 40,
  /** A blow's own push may still turn one with no direction this long after
   *  it began (ms): they are the same moment. */
  turnMs: 50,
  /** It eases back over the effect's own length, within these (ms). */
  fallMs: [140, 260],
} as const;

export interface PushOptions {
  /** An ultimate's moment, a knockout, a boss's slam: up to `strong`. */
  strong?: boolean;
  /** Which way the picture goes (any length). Straight down when not given. */
  x?: number;
  y?: number;
}

/** 0 → 1, level at both ends. */
const smooth = (k: number) =>
  0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, k)));

/** The push itself, free of Phaser: offsets are fractions of the view's width. */
export class PushMotion {
  private size = 0;
  private dir = { x: 0, y: 1 };
  /** Whether this push was given a direction. */
  private aimed = false;
  private rise = 0;
  private fall = 0;
  private age = 0;
  /** Where the picture was when this push took over from another. */
  private from = { x: 0, y: 0 };
  offset = { x: 0, y: 0 };
  get running() {
    return this.size > 0;
  }
  /**
   * Pushes never add up or start over: during one, another of the same size
   * or smaller is let go, and a bigger one takes over from where the picture
   * is. So does one as big that knows its way, in the first moment of one that
   * does not: a hit's effect asks for a push just before the hit itself, which
   * knows where the blow came from.
   */
  push(ms: number, intensity: number, options: PushOptions = {}) {
    const size = Math.min(
      intensity * CAMERA_PUSH.perIntensity,
      options.strong ? CAMERA_PUSH.strong : CAMERA_PUSH.live,
    );
    const { x = 0, y = 0 } = options,
      length = Math.hypot(x, y);
    const turns =
      length > 0 &&
      this.running &&
      !this.aimed &&
      this.age <= CAMERA_PUSH.turnMs &&
      size === this.size;
    if (!(size > this.size) && !turns) return;
    this.aimed = length > 0;
    this.dir = length > 0 ? { x: x / length, y: y / length } : { x: 0, y: 1 };
    this.from = { ...this.offset };
    this.size = size;
    this.rise = Math.max(
      CAMERA_PUSH.minRiseMs,
      (CAMERA_PUSH.riseMs * size) / CAMERA_PUSH.live,
    );
    const [shortest, longest] = CAMERA_PUSH.fallMs;
    this.fall = Math.min(longest, Math.max(shortest, ms));
    this.age = 0;
  }
  step(delta: number) {
    if (!this.running) return;
    this.age += delta;
    if (this.age >= this.rise + this.fall) return this.reset();
    const out = smooth(this.age / this.rise),
      back = smooth((this.age - this.rise) / this.fall),
      far = this.size * (out - back);
    this.offset = {
      x: this.from.x * (1 - out) + this.dir.x * far,
      y: this.from.y * (1 - out) + this.dir.y * far,
    };
  }
  reset() {
    this.size = 0;
    this.from = { x: 0, y: 0 };
    this.offset = { x: 0, y: 0 };
  }
}

interface CameraMatrix {
  matrix: { translate(x: number, y: number): unknown };
}

/** Takes the place of the camera's own Shake effect: Phaser updates and
 *  draws it as it did that one. */
class CameraPush {
  readonly motion = new PushMotion();
  constructor(readonly camera: Phaser.Cameras.Scene2D.Camera) {}
  get isRunning() {
    return this.motion.running;
  }
  /** Phaser asks its shake effect to start this way. */
  start(ms = 100, intensity: number | { x: number } = 0) {
    this.motion.push(
      ms,
      typeof intensity === "number" ? intensity : intensity.x,
    );
    return this.camera;
  }
  update(_time: number, delta: number) {
    this.motion.step(delta);
  }
  preRender() {
    if (!this.motion.running) return;
    const { x, y } = this.motion.offset;
    // The matrix scales by the zoom already: undone here, so a push is the
    // same share of the screen at every graphics level.
    const unit = this.camera.width / (this.camera.zoom || 1);
    // Phaser's types leave out the camera's matrix.
    (this.camera as unknown as CameraMatrix).matrix.translate(
      x * unit,
      y * unit,
    );
  }
  reset() {
    this.motion.reset();
  }
  destroy() {
    this.motion.reset();
  }
}

/** Push this camera's picture once (see the top). */
export function pushCamera(
  camera: Phaser.Cameras.Scene2D.Camera,
  ms: number,
  intensity: number,
  options?: PushOptions,
) {
  let effect = camera.shakeEffect as unknown;
  if (!(effect instanceof CameraPush)) {
    effect = new CameraPush(camera);
    (camera as unknown as { shakeEffect: unknown }).shakeEffect = effect;
  }
  (effect as CameraPush).motion.push(ms, intensity, options);
}
