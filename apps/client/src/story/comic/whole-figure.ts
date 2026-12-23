/**
 * Lets a figure of a playing panel fade, turn over or be cut off as one
 * picture. A rig is many
 * images one over another: each at half strength shows the ones under it
 * through itself (a leg through a body). So what is drawn between this
 * pair's two marks goes to a sheet of its own first, and the sheet to the
 * panel's canvas at the figure's alpha. Canvas renderer only, which is what
 * the comic's game uses (comic-rig-game.ts).
 */
import type Phaser from "phaser";
import { layOver, type Wash } from "./figure-wash";

type CanvasRenderer = Phaser.Renderer.Canvas.CanvasRenderer;

/** Phaser's extern draws nothing on a canvas; this is its drawing step. */
interface CanvasMark extends Phaser.GameObjects.Extern {
  renderCanvas(renderer: CanvasRenderer): void;
}

export class WholeFigure {
  /** How much of the figure shows, 0 to 1. */
  alpha = 1;
  /** What of it lies under this many px of the canvas isn't drawn. */
  floor = Infinity;
  /** Turned over: by how much (radians), about which of the canvas's pixels. */
  turned?: { by: number; x: number; y: number };
  private readonly sheet = document.createElement("canvas");
  private readonly marks: CanvasMark[];
  private panel?: CanvasRenderingContext2D;

  /**
   * For all that is drawn over depth `from` and under `to`, with `wash`
   * laid over it: an Echo's pale violet, a silhouette's black.
   */
  constructor(
    scene: Phaser.Scene,
    from: number,
    to: number,
    private readonly wash?: Wash,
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
    const plain = this.alpha >= 1 && this.floor === Infinity;
    if (plain && !this.turned && !this.wash) return;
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
    if (this.wash) layOver(renderer.currentContext, this.wash);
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
