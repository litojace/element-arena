/**
 * Lets a figure of a playing panel fade, turn over or be cut off as one
 * picture. A rig is many
 * images one over another: each at half strength shows the ones under it
 * through itself (a leg through a body). So what is drawn between this
 * pair's two marks, its effects included, goes to a sheet of its own first
 * (animation/canvas-sheet.ts), and the sheet to the panel's canvas at the
 * figure's alpha. Canvas renderer only, which is what
 * the comic's game uses (comic-rig-game.ts).
 */
import type Phaser from "phaser";
import { CanvasSheet, type Turn } from "../../animation/canvas-sheet";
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
  turned?: Turn;
  private readonly sheet = new CanvasSheet();
  private readonly marks: CanvasMark[];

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
    if (!plain || this.turned || this.wash) this.sheet.open(renderer);
  }

  private end(renderer: CanvasRenderer) {
    const { ink } = this.sheet;
    if (ink && this.wash) layOver(ink, this.wash);
    this.sheet.close(renderer, this.alpha, this.turned, this.floor);
  }

  destroy() {
    for (const m of this.marks) m.destroy();
    this.sheet.clear();
  }
}
