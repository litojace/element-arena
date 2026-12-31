import type Phaser from "phaser";
import { packed, screenBox, type Box, type Placed } from "./fade-boxes";

type Container = Phaser.GameObjects.Container;
type Camera = Phaser.Cameras.Scene2D.Camera;
type RenderTarget = Phaser.Renderer.WebGL.RenderTarget;
/** What Phaser's types leave out of what it has. */
type Renderer = Phaser.Renderer.WebGL.WebGLRenderer & {
  gl: WebGLRenderingContext;
  renderTarget: RenderTarget;
};
type Pipeline = Phaser.Renderer.WebGL.WebGLPipeline & {
  activeTextures: unknown[];
};
type Matrix = Phaser.GameObjects.Components.TransformMatrix;

/** Phaser's class: the module itself loads on demand (phaser-runtime.ts). */
type RenderTargetClass = new (
  renderer: Renderer,
  width: number,
  height: number,
  scale: number,
  minFilter: number,
  autoClear: boolean,
  autoResize: boolean,
  depthBuffer: boolean,
) => RenderTarget;

/** Phaser's ids of the two ways a figure's pictures are drawn. */
const NORMAL = 0,
  ADD = 1;

/** White at a strength, as Phaser packs a tint. */
const thinned = (alpha: number) =>
  ((Math.round(alpha * 255) << 24) | 0xffffff) >>> 0;

/**
 * The sheet a fight's fading figures are drawn on, each whole and in a place
 * of its own, and the strength each is then laid on the court at
 * (whole-fade.ts). One for the renderer, made with its first fighter, behind
 * the loading screen: nothing is made as a figure starts to fade.
 *
 * It is filled once a frame, before anything is drawn on the screen, so a
 * phone's graphics card leaves the screen's picture once and not again for
 * each figure. A frame with nobody fading doesn't touch it.
 */
export class FadeSheet {
  private static readonly sheets = new WeakMap<object, FadeSheet>();
  /** The renderer's sheet. */
  static of(renderer: object) {
    let sheet = this.sheets.get(renderer);
    if (!sheet)
      this.sheets.set(renderer, (sheet = new FadeSheet(renderer as Renderer)));
    return sheet;
  }

  private readonly figures = new Map<Container, (camera: Camera) => void>();
  private readonly target: RenderTarget;
  /** Where each figure of this frame lies, on the screen and on the sheet. */
  private places = new Map<object, Placed>();
  /** The texture units the sheet was last read from. */
  private readonly units = new Set<number>();

  private constructor(private readonly renderer: Renderer) {
    const Target = renderer.renderTarget.constructor as RenderTargetClass;
    this.target = new Target(
      renderer,
      renderer.width,
      sheetHeight(renderer.height),
      1,
      0,
      true,
      false,
      false,
    );
    // Phaser's own resizing would make it as tall as the screen.
    (this.target as { autoResize: boolean }).autoResize = true;
    renderer.on("resize", (width: number, height: number) =>
      this.resize(width, sheetHeight(height)),
    );
    renderer.on("render", (scene: Phaser.Scene, camera: Camera) =>
      this.fill(scene, camera),
    );
  }

  private resize(width: number, height: number) {
    this.target.resize(width, height);
    // Phaser asks a sheet it throws away for a depth buffer, which this one
    // never had: not an error for the next to look for one to find.
    this.renderer.gl.getError();
  }

  /** `draw` draws the figure whole, where it stands. */
  add(root: Container, draw: (camera: Camera) => void) {
    this.figures.set(root, draw);
    root.once("destroy", () => this.figures.delete(root));
  }

  /** Lay a figure on the screen at its strength; false if it isn't on the sheet. */
  lay(root: Container) {
    const place = this.places.get(root);
    if (!place) return false;
    const { x, y, width, height, atX, atY } = place,
      { target, renderer } = this;
    if (!width || !height) return true;
    // As Phaser does before a container: what was drawn last may be a light.
    renderer.setBlendMode(NORMAL);
    const pipeline = renderer.pipelines.set(
        renderer.pipelines.default,
      ) as Pipeline,
      unit = pipeline.setTexture2D(target.texture),
      tint = thinned(root.alpha),
      left = atX / target.width,
      right = (atX + width) / target.width,
      // A picture drawn on a sheet stands on its head to whoever reads it.
      top = 1 - atY / target.height,
      bottom = 1 - (atY + height) / target.height;
    this.units.add(unit);
    pipeline.batchQuad(
      root,
      x,
      y,
      x,
      y + height,
      x + width,
      y + height,
      x + width,
      y,
      left,
      top,
      right,
      bottom,
      tint,
      tint,
      tint,
      tint,
      0,
      target.texture,
      unit,
    );
    return true;
  }

  /** Before a camera's frame: its fading figures, each whole, on the sheet. */
  private fill(scene: Phaser.Scene, camera: Camera) {
    this.places.clear();
    const boxes: Box[] = [];
    for (const root of this.figures.keys())
      if (
        root.scene === scene &&
        root.alpha > 0 &&
        root.alpha < 1 &&
        root.willRender(camera)
      )
        boxes.push({ root, ...screenBox(root, camera, this.renderer) });
    if (!boxes.length) return;
    this.places = packed(boxes, this.target);
    // A close-up, or a crowd: as tall as the screen, from here on.
    if (
      this.places.size < boxes.length &&
      this.target.height < this.renderer.height
    ) {
      this.resize(this.target.width, this.renderer.height);
      this.places = packed(boxes, this.target);
    }
    if (!this.places.size) return;
    const { renderer, target } = this,
      { matrix } = camera as unknown as { matrix: Matrix },
      { e, f } = matrix;
    this.letGo();
    target.bind(true);
    renderer.setProjectionMatrix(target.width, target.height);
    const back = this.lightsApart();
    for (const [root, { x, y, atX, atY }] of this.places) {
      // By whole pixels, so that it is the picture the screen would show.
      matrix.e = e + atX - x;
      matrix.f = f + atY - y;
      this.figures.get(root as Container)!(camera);
    }
    matrix.e = e;
    matrix.f = f;
    back();
    target.unbind(true);
    renderer.resetProjectionMatrix();
    renderer.resetViewport();
    renderer.resetScissor();
  }

  /**
   * On the sheet a light (a costume's glow, drawn to add to what is behind
   * it) leaves its color and covers nothing, so that it still adds to the
   * court when the sheet is laid there. Phaser's own way reckons with a full
   * screen behind it. Answers how to go back to that.
   */
  private lightsApart() {
    const { renderer } = this,
      { gl } = renderer,
      add = (renderer.blendModes as { func: number[] }[])[ADD],
      { func } = add;
    renderer.setBlendMode(NORMAL);
    add.func = [gl.ONE, gl.ONE, gl.ZERO, gl.ONE];
    return () => {
      renderer.setBlendMode(NORMAL);
      add.func = func;
    };
  }

  /** Not read from any more: a sheet can't be drawn on while it is. */
  private letGo() {
    const { renderer, units } = this,
      { gl } = renderer,
      current = renderer.pipelines.current as Pipeline | null;
    if (!units.size) return;
    renderer.flush();
    for (const unit of units) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, renderer.whiteTexture.webGLTexture);
    }
    if (current) current.activeTextures.length = 0;
    units.clear();
  }
}

/** Half the screen: room for a fight's fighters, side by side. */
const sheetHeight = (screen: number) => Math.ceil(screen / 2);
