/**
 * Lets a figure of a playing panel fade, or be cut off, as one picture. A
 * rig is many
 * images one over another: each at half strength shows the ones under it
 * through itself (a leg through a body). So what is drawn between this
 * pair's two marks goes to a sheet of its own first, and the sheet to the
 * panel's canvas at the figure's alpha. Canvas renderer only, which is what
 * the comic's game uses (comic-rig-game.ts).
 */
import type Phaser from "phaser";

type CanvasRenderer = Phaser.Renderer.Canvas.CanvasRenderer;

/** Phaser's extern draws nothing on a canvas; this is its drawing step. */
interface CanvasMark extends Phaser.GameObjects.Extern {
  renderCanvas(renderer: CanvasRenderer): void;
}

/** Everything drawn on `sheet` so far, black. */
function blacken(sheet: CanvasRenderingContext2D) {
  sheet.save();
  sheet.setTransform(1, 0, 0, 1, 0, 0);
  sheet.globalAlpha = 1;
  sheet.globalCompositeOperation = "source-in";
  sheet.fillStyle = "#000";
  sheet.fillRect(0, 0, sheet.canvas.width, sheet.canvas.height);
  sheet.restore();
}

export class WholeFigure {
  /** How much of the figure shows, 0 to 1. */
  alpha = 1;
  /** What of it lies under this many px of the canvas isn't drawn. */
  floor = Infinity;
  private readonly sheet = document.createElement("canvas");
  private readonly marks: CanvasMark[];
  private panel?: CanvasRenderingContext2D;

  /**
   * For all that is drawn over depth `from` and under `to`. `silhouette`:
   * only its shape, black (its still: story.css, .is-silhouette).
   */
  constructor(
    scene: Phaser.Scene,
    from: number,
    to: number,
    private readonly silhouette = false,
  ) {
    const mark = (
      depth: number,
      draw: (renderer: CanvasRenderer) => void,
    ): CanvasMark => {
      const extern = scene.add.extern() as CanvasMark;
      extern.setDepth(depth);
      extern.renderCanvas = draw;
      return extern;
    };
    this.marks = [
      mark(from, (renderer) => this.begin(renderer)),
      mark(to, (renderer) => this.end(renderer)),
    ];
  }

  private begin(renderer: CanvasRenderer) {
    if (this.alpha >= 1 && this.floor === Infinity && !this.silhouette) return;
    const panel = renderer.currentContext;
    const { width, height } = panel.canvas;
    // (Setting a canvas's size also clears it.)
    if (this.sheet.width !== width || this.sheet.height !== height)
      Object.assign(this.sheet, { width, height });
    const own = this.sheet.getContext("2d");
    if (!own) return;
    own.setTransform(1, 0, 0, 1, 0, 0);
    own.clearRect(0, 0, width, height);
    own.setTransform(panel.getTransform());
    this.panel = panel;
    renderer.currentContext = own;
  }

  private end(renderer: CanvasRenderer) {
    const { panel } = this;
    if (!panel) return;
    this.panel = undefined;
    if (this.silhouette) blacken(renderer.currentContext);
    renderer.currentContext = panel;
    panel.save();
    panel.setTransform(1, 0, 0, 1, 0, 0);
    panel.globalAlpha = this.alpha;
    panel.globalCompositeOperation = "source-over";
    const { width, height } = this.sheet;
    const shown = Math.max(0, Math.min(height, Math.round(this.floor)));
    if (shown)
      panel.drawImage(this.sheet, 0, 0, width, shown, 0, 0, width, shown);
    panel.restore();
  }

  destroy() {
    for (const m of this.marks) m.destroy();
    this.sheet.width = this.sheet.height = 0;
  }
}
