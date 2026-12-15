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
 *  - Only where the frame has something behind the fighter. The stage says
 *    where that is (`sync`): the draw is cropped to it, and skipped when the
 *    pet is clear of it.
 *
 * Where the pet sits is read from the page only when asked (`measure`: on a
 * resize, a new pet, a new stage; `remeasure`: when the page moves the stage
 * without one), never each frame.
 */

/** A box in the scene's world. */
export interface WorldBox {
  x: number;
  y: number;
  w: number;
  h: number;
}
/**
 * Where a frame drew behind its fighter: anywhere on the stage, inside one
 * box of it, or nowhere.
 */
export type Behind = "anywhere" | WorldBox | null;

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

/** The part two boxes share, if they share any. */
export function sharedBox(a: WorldBox, b: WorldBox): WorldBox | null {
  const x = Math.max(a.x, b.x),
    y = Math.max(a.y, b.y);
  const w = Math.min(a.x + a.w, b.x + b.w) - x,
    h = Math.min(a.y + a.h, b.y + b.h) - y;
  return w > 0 && h > 0 ? { x, y, w, h } : null;
}

export class PreviewCutout {
  /** The pet's shape, grown: painted each frame it is laid. */
  private grown?: HTMLCanvasElement;
  /** The one picture that erases with it. */
  private image?: Phaser.GameObjects.Image;
  private key = "";
  private el: HTMLCanvasElement | null = null;
  /** The pet's box in the game canvas's pixels, from the last `measure`. */
  private box?: WorldBox;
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
   * cut-out over the pet, where the frame has something behind the fighter
   * (`behind`, in the scene's world).
   */
  sync(behind: Behind) {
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
    // game px each way, in its own pixels.
    const kx = el.width / (b.x - a.x),
      ky = el.height / (b.y - a.y);
    const grow = GROW / cam.zoom;
    const padX = Math.ceil(grow * kx),
      padY = Math.ceil(grow * ky);
    /** The grown shape's canvas, in the world. */
    const shape: WorldBox = {
      x: a.x - padX / kx,
      y: a.y - padY / ky,
      w: (el.width + 2 * padX) / kx,
      h: (el.height + 2 * padY) / ky,
    };
    const cut = behind === "anywhere" ? shape : sharedBox(shape, behind);
    if (!cut) return this.hide();
    const image = this.paint(el, padX, padY, grow * kx, grow * ky);
    if (!image) return;
    // Whole pixels of the shape, outward: past `behind` there is nothing to
    // erase, so a pixel more changes nothing.
    const x0 = Math.floor((cut.x - shape.x) * kx),
      y0 = Math.floor((cut.y - shape.y) * ky),
      x1 = Math.ceil((cut.x + cut.w - shape.x) * kx),
      y1 = Math.ceil((cut.y + cut.h - shape.y) * ky);
    image
      .setPosition(shape.x, shape.y)
      .setDisplaySize(shape.w, shape.h)
      .setCrop(x0, y0, x1 - x0, y1 - y0)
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
   * Paints the pet's latest frame, grown (`gx`, `gy` of its pixels each
   * way), on a canvas `padX`, `padY` wider than the pet's each side, and
   * gives the picture that erases with it. The canvas and its picture are
   * made again when the pet's canvas changes size.
   */
  private paint(
    el: HTMLCanvasElement,
    padX: number,
    padY: number,
    gx: number,
    gy: number,
  ) {
    const w = el.width + 2 * padX,
      h = el.height + 2 * padY;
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
    for (const [dx, dy] of OFFSETS)
      g.drawImage(el, padX + dx * gx, padY + dy * gy);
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
