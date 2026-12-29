import type Phaser from "phaser";

type CanvasRenderer = Phaser.Renderer.Canvas.CanvasRenderer;

/** A turn: by how much (radians), about which of the canvas's pixels. */
export interface Turn {
  by: number;
  x: number;
  y: number;
}

/**
 * A sheet that takes, for a while, what Phaser's canvas renderer draws, and
 * is then laid on the canvas as one picture: how many images one over
 * another fade together.
 */
export class CanvasSheet {
  private readonly sheet = document.createElement("canvas");
  private under?: CanvasRenderingContext2D;

  /** From here on the renderer draws on the sheet. */
  open(renderer: CanvasRenderer) {
    const under = renderer.currentContext;
    const { width, height } = under.canvas;
    // (Setting a canvas's size also clears it.)
    if (this.sheet.width !== width || this.sheet.height !== height)
      Object.assign(this.sheet, { width, height });
    const own = this.sheet.getContext("2d");
    if (!own) return;
    own.setTransform(1, 0, 0, 1, 0, 0);
    own.clearRect(0, 0, width, height);
    own.setTransform(under.getTransform());
    this.under = under;
    renderer.currentContext = own;
  }

  /** The sheet's context while it is open. */
  get ink() {
    return this.under && this.sheet.getContext("2d");
  }

  /** Lay the sheet on the canvas at `alpha`, `turned` or as it is, without
   *  what lies under `floor` px of it; the renderer goes on there. */
  close(
    renderer: CanvasRenderer,
    alpha: number,
    turned?: Turn,
    floor = Infinity,
  ) {
    const { under } = this;
    if (!under) return;
    this.under = undefined;
    renderer.currentContext = under;
    under.save();
    under.setTransform(1, 0, 0, 1, 0, 0);
    if (turned) {
      const { by, x, y } = turned;
      under.translate(x, y);
      under.rotate(by);
      under.translate(-x, -y);
    }
    under.globalAlpha = alpha;
    under.globalCompositeOperation = "source-over";
    const { width, height } = this.sheet;
    const shown = Math.max(0, Math.min(height, Math.round(floor)));
    if (shown)
      under.drawImage(this.sheet, 0, 0, width, shown, 0, 0, width, shown);
    under.restore();
  }

  /** Let its pixels go. */
  clear() {
    this.sheet.width = this.sheet.height = 0;
  }
}
