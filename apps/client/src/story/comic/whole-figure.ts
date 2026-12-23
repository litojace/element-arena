/**
 * Lets a figure of a playing panel fade, or turn over, as one picture. A rig is many
 * images one over another: each at half strength shows the ones under it
 * through itself (a leg through a body). So what is drawn between this
 * pair's two marks goes to a sheet of its own first, and the sheet to the
 * panel's canvas at the figure's alpha. Canvas renderer only, which is what
 * the comic's game uses (comic-rig-game.ts).
 */
import type Phaser from "phaser";
import { mistOver } from "./echo-mist";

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
  /** Pale mist fills it (an Echo before a busy wall: echo-mist.ts). */
  misted = false;
  /** Turned over: by how much (radians), about which of the canvas's pixels. */
  turned?: { by: number; x: number; y: number };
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
    if (this.alpha >= 1 && !this.turned && !this.silhouette) return;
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
    if (this.misted) mistOver(renderer.currentContext);
    if (this.silhouette) blacken(renderer.currentContext);
    renderer.currentContext = panel;
    panel.save();
    panel.setTransform(1, 0, 0, 1, 0, 0);
    if (this.turned) {
      const { by, x, y } = this.turned;
      panel.translate(x, y);
      panel.rotate(by);
      panel.translate(-x, -y);
    }
    panel.globalAlpha = this.alpha;
    panel.globalCompositeOperation = "source-over";
    panel.drawImage(this.sheet, 0, 0);
    panel.restore();
  }

  destroy() {
    for (const m of this.marks) m.destroy();
    this.sheet.width = this.sheet.height = 0;
  }
}
