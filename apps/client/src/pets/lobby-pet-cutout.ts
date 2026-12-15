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
 * Where the pet sits is read from the page only when asked (`measure`: on a
 * resize, a new pet, a new stage), never each frame.
 */
/** How far the cut-out reaches past the pet's edge (game canvas px). */
const GROW = 6;
const OFFSETS: [number, number][] = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export class PreviewCutout {
  /** The pet's picture, and copies a little off it each way. */
  private images: Phaser.GameObjects.Image[] = [];
  private key = "";
  private el: HTMLCanvasElement | null = null;
  /** The pet's box in the game canvas's pixels, from the last `measure`. */
  private box?: { x: number; y: number; w: number; h: number };
  private static next = 0;

  /** `erase`: Phaser.BlendModes.ERASE (passed in: Phaser loads on demand). */
  constructor(
    private scene: Phaser.Scene,
    private depth: number,
    private erase: number,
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

  /** Each frame, after the camera is set: lay the cut-out over the pet. */
  sync() {
    const el = this.el,
      box = this.box;
    if (!el || !box || !el.width || !el.height) {
      for (const i of this.images) i.setVisible(false);
      return;
    }
    const tex = this.key ? this.scene.textures.get(this.key) : undefined;
    // The pet's canvas is repainted at another size when it resizes.
    if (
      !tex ||
      tex.source[0]?.width !== el.width ||
      tex.source[0]?.height !== el.height
    )
      this.make(el);
    const cam = this.scene.cameras.main;
    const a = cam.getWorldPoint(box.x, box.y),
      b = cam.getWorldPoint(box.x + box.w, box.y + box.h);
    // A little wider than the pet (GROW game px each way): its thin strokes
    // (a leaf, a stem) are cut out whole after scaling, and a pet that has
    // moved since its last frame still is.
    const grow = GROW / cam.zoom;
    this.images.forEach((image, i) => {
      const [dx, dy] = OFFSETS[i];
      image
        .setVisible(true)
        .setPosition(a.x + dx * grow, a.y + dy * grow)
        .setDisplaySize(b.x - a.x, b.y - a.y);
    });
  }

  destroy() {
    this.drop();
    this.el = null;
  }

  private make(el: HTMLCanvasElement) {
    this.drop();
    this.key = `preview-cutout-${PreviewCutout.next++}`;
    // A plain image source, never read back (canvas-texture.ts): the canvas
    // renderer draws from the pet's own canvas, its latest frame each time.
    addCanvasTexture(this.scene.textures, this.key, el);
    this.images = OFFSETS.map(() =>
      this.scene.add
        .image(0, 0, this.key)
        .setOrigin(0, 0)
        .setDepth(this.depth)
        .setBlendMode(this.erase),
    );
  }

  private drop() {
    for (const i of this.images) i.destroy();
    this.images = [];
    if (this.key && this.scene.textures.exists(this.key))
      this.scene.textures.remove(this.key);
    this.key = "";
  }
}
