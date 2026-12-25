/**
 * The Plaza's ground, kept as last drawn while the camera rests
 * (docs/network-performance.md, "Heat").
 *
 * The ground is one picture, a pixel to each world unit, enlarged over the
 * whole screen with "high" smoothing: the dearest single draw of a frame,
 * and made again 60 times a second for someone just standing there, which is
 * most of a visit. While the camera rests, those very pixels are kept on a
 * canvas the screen's size and copied one to one. The moment it moves, the
 * ground is drawn as before.
 */
import { canvas2d } from "../app/canvas2d";

/** The camera rests: it moved less than this since the last frame (px). */
const RESTING_STEP = 0.002;
/** …for this many frames in a row, so a slow start or stop keeps nothing. */
export const RESTING_FRAMES = 10;
/**
 * How far the camera may creep from where the ground was kept before it is
 * drawn again (canvas px): far under what anyone can see.
 */
const MAX_CREEP = 0.02;

/** The furthest any corner of the canvas lands from where `b` puts it. */
const apart = (a: DOMMatrix, b: DOMMatrix, reach: number) =>
  Math.max(Math.abs(a.e - b.e), Math.abs(a.f - b.f)) +
  Math.abs(a.a - b.a) * reach;

export class StillGround {
  private layer: HTMLCanvasElement | null = null;
  private last: DOMMatrix | null = null;
  private keptAt: DOMMatrix | null = null;
  private resting = 0;

  /**
   * Draw the ground on `g`, whose transform is the camera's. `paint` draws it
   * on the context it is given, under that same transform.
   */
  draw(
    g: CanvasRenderingContext2D,
    paint: (to: CanvasRenderingContext2D) => void,
  ) {
    const { width, height } = g.canvas,
      camera = g.getTransform(),
      reach = Math.max(width, height);
    const rests = this.last && apart(camera, this.last, reach) < RESTING_STEP;
    this.resting = rests ? this.resting + 1 : 0;
    this.last = camera;
    if (this.resting < RESTING_FRAMES) return paint(g);
    const layer = (this.layer ??= document.createElement("canvas"));
    if (
      !this.keptAt ||
      layer.width !== width ||
      layer.height !== height ||
      apart(camera, this.keptAt, reach) > MAX_CREEP
    ) {
      // (Setting its size clears it and its settings.)
      layer.width = width;
      layer.height = height;
      const to = canvas2d(layer, "the Plaza's kept ground");
      to.imageSmoothingQuality = g.imageSmoothingQuality;
      to.setTransform(camera);
      paint(to);
      this.keptAt = camera;
    }
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(layer, 0, 0);
    g.restore();
  }

  /** Let the kept picture go: the ground was painted anew, or put away. */
  release() {
    if (this.layer) this.layer.width = this.layer.height = 0;
    this.layer = this.last = this.keptAt = null;
    this.resting = 0;
  }
}
