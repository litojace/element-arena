import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";

/**
 * A shape cut out of what a preview draws behind its fighter: the Lobby's
 * pet (owner, 15 Dec: "nhớ là vòng nằm sau pet nha"). The pet's own canvas
 * lies under the fighter's (themes/poster/lobby-pet.css: it stands behind
 * the fighter's edge), so a halo or glow drawn behind the fighter would
 * cover it. Its live picture, drawn with ERASE between the layers behind the
 * fighter and the fighter itself (`depth`), clears those layers wherever the
 * pet is: the halo shows behind the pet, the fighter still in front of it.
 *
 * It costs what it erases, so a frame erases as little as it needs (owner,
 * 15 Dec: Mythic skins lagged in the Lobby; five draws of the pet's whole
 * canvas over the stage were a quarter of a frame:
 * docs/network-performance.md, section 30):
 *  - The pet's shape, grown, is painted on a small canvas of the pet's own
 *    size, and laid on the stage with one ERASE draw.
 *  - Only in a frame that has something behind the fighter (`sync`): a
 *    fighter with no halo, ring, aura or shadow on the stage erases nothing.
 *
 * Where the pet sits is read from the page only when asked (`measure`: on a
 * resize, a new pet, a new stage; `remeasure`: when the page moves the stage
 * without one), never each frame.
 */

/** How far the cut-out reaches past the pet's edge (game canvas px). */
const GROW = 6;
/**
 * The pet's picture and copies a little off it each way: its shape, grown,
 * so its thin strokes (a leaf, a stem) are cut out whole after scaling, and
 * a pet that has moved since its last frame still is.
 */
const OFFSETS: [number, number][] = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export class PreviewCutout {
  /** The pet's shape, grown: painted each frame it is laid. */
  private grown?: HTMLCanvasElement;
  /** The one picture that erases with it. */
  private image?: Phaser.GameObjects.Image;
  private key = "";
  private el: HTMLCanvasElement | null = null;
  /** The pet's box in the game canvas's pixels, from the last `measure`. */
  private box?: { x: number; y: number; w: number; h: number };
  /** The page moved the stage or the pet since the last `measure`. */
  private moved = false;
  /** Said once: a canvas that gives no 2D context cuts nothing out. */
  private warned = false;
  private static next = 0;

  /**
   * `erase`: Phaser.BlendModes.ERASE (passed in: Phaser loads on demand).
   * `canvas`: makes the small canvas the grown shape is painted on.
   */
  constructor(
    private scene: Phaser.Scene,
    private depth: number,
    private erase: number,
    private canvas: () => HTMLCanvasElement = () =>
      document.createElement("canvas"),
  ) {}

  /** Cut out this canvas's picture (null: nothing). */
  set(el: HTMLCanvasElement | null) {
    if (el === this.el) return;
    this.el = el;
    this.drop();
    this.measure();
  }

  /** Where the pet's canvas lies over the game's, read from the page. */
  measure() {
    const el = this.el,
      canvas = this.scene.game.canvas;
    if (!el || !canvas?.isConnected) return void (this.box = undefined);
    const c = canvas.getBoundingClientRect(),
      p = el.getBoundingClientRect();
    if (!c.width || !p.width) return void (this.box = undefined);
    const k = canvas.width / c.width;
    this.box = {
      x: (p.left - c.left) * k,
      y: (p.top - c.top) * k,
      w: p.width * k,
      h: p.height * k,
    };
  }

  /**
   * The page has moved the stage or the pet without a resize (the Lobby's
   * fighter floats until its live rig shows, lobby.css `lobby-idle`, so a
   * place read while it waited is up to 1.6% of its height off): read the
   * pet's place again at the next frame. By then the page has laid the move
   * out, so the read forces no layout of its own.
   */
  remeasure() {
    this.moved = true;
  }

  /**
   * Each frame, once the camera is set and the frame is drawn: lay the
   * cut-out over the pet, if the frame drew anything behind the fighter
   * (`behind`).
   */
  sync(behind: boolean) {
    if (this.moved) {
      this.moved = false;
      this.measure();
    }
    const el = this.el,
      box = this.box;
    if (!el || !box || !el.width || !el.height || !behind) return this.hide();
    const cam = this.scene.cameras.main;
    const a = cam.getWorldPoint(box.x, box.y),
      b = cam.getWorldPoint(box.x + box.w, box.y + box.h);
    // The pet's pixels to a world unit, and how far its shape grows: GROW
    // game px each way, to the nearest whole pixel of its own. On whole
    // pixels a copy is a plain copy; between them every pixel of it is
    // smoothed, most of the painting's cost on a phone at 3x.
    const kx = el.width / (b.x - a.x),
      ky = el.height / (b.y - a.y);
    const grow = GROW / cam.zoom;
    const gx = Math.max(1, Math.round(grow * kx)),
      gy = Math.max(1, Math.round(grow * ky));
    // The grown shape's canvas lies over the pet's, its margin round it.
    this.paint(el, gx, gy)
      ?.setPosition(a.x - gx / kx, a.y - gy / ky)
      .setDisplaySize((el.width + 2 * gx) / kx, (el.height + 2 * gy) / ky)
      .setVisible(true);
  }

  destroy() {
    this.drop();
    this.el = null;
  }

  private hide() {
    this.image?.setVisible(false);
  }

  /**
   * Paints the pet's latest frame, grown (`gx`, `gy` whole pixels of its
   * own each way), on a canvas that much wider than the pet's each side,
   * and gives the picture that erases with it. The canvas and its picture
   * are made again when the pet's canvas changes size.
   */
  private paint(el: HTMLCanvasElement, gx: number, gy: number) {
    const w = el.width + 2 * gx,
      h = el.height + 2 * gy;
    if (!this.grown || this.grown.width !== w || this.grown.height !== h)
      this.make(w, h);
    const g = this.grown?.getContext("2d");
    if (!g) {
      if (!this.warned)
        console.warn(
          `[lobby-pet-cutout] no 2D context for the pet's grown shape (${w}x${h}): nothing is cut out`,
        );
      this.warned = true;
      this.hide();
      return undefined;
    }
    g.clearRect(0, 0, w, h);
    for (const [dx, dy] of OFFSETS) g.drawImage(el, gx + dx * gx, gy + dy * gy);
    return this.image;
  }

  private make(w: number, h: number) {
    this.drop();
    const grown = (this.grown = this.canvas());
    grown.width = w;
    grown.height = h;
    this.key = `preview-cutout-${PreviewCutout.next++}`;
    // A plain image source, never read back (canvas-texture.ts): the canvas
    // renderer draws from the canvas itself, its latest painting each time.
    addCanvasTexture(this.scene.textures, this.key, grown);
    this.image = this.scene.add
      .image(0, 0, this.key)
      .setOrigin(0, 0)
      .setDepth(this.depth)
      .setBlendMode(this.erase);
  }

  private drop() {
    this.image?.destroy();
    this.image = undefined;
    if (this.key && this.scene.textures.exists(this.key))
      this.scene.textures.remove(this.key);
    this.key = "";
    this.grown = undefined;
  }
}
