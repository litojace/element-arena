import { COMMAND } from "./graphics-list/commands";
import { cutStill, stillsDrawn, type Still } from "./graphics-list/stills";
import type { G } from "./fx-kits";

/**
 * Drawings that come back the same frame after frame, by name: each is drawn
 * once round (0, 0), and from then on only put where it stands. The name must
 * say everything its look depends on but its place and how far it has faded.
 */
export class StillDrawings<Name> {
  private kept = new Map<Name, Still>();
  /** The oldest goes when there are more than `most`. */
  constructor(private readonly most: number) {}

  /**
   * Put drawing `name` at (x, y) with `alpha` of its own. `draw` draws it
   * round (0, 0), with `alpha`: once, or every time where still drawings
   * can't be (Phaser's Canvas renderer, or another version's). It leaves no
   * fill or line style behind it.
   */
  put(
    g: G,
    name: Name,
    x: number,
    y: number,
    alpha: number,
    draw: (g: G, alpha: number) => void,
  ) {
    if (alpha <= 0) return;
    if (!stillsDrawn() || g.scene.sys.game.renderer.type !== WEBGL) {
      g.save();
      g.translateCanvas(x, y);
      draw(g, alpha);
      g.restore();
      return;
    }
    const list = (g as unknown as { commandBuffer: number[] }).commandBuffer;
    let still = this.kept.get(name);
    if (!still) {
      // It draws into the layer; what it wrote there is taken out again.
      const from = list.length;
      draw(g, 1);
      still = cutStill(list.splice(from));
      if (this.kept.size >= this.most)
        this.kept.delete(this.kept.keys().next().value as Name);
      this.kept.set(name, still);
    }
    list.push(COMMAND.STILL, still.id, x, y, alpha);
  }
}
/** Phaser.WEBGL: Phaser itself loads later (phaser-runtime.ts). */
const WEBGL = 2;
