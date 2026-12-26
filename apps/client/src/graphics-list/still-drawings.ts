import { COMMAND } from "./commands";
import { OWN_COLOURS, cutStill, ownList, type Still } from "./stills";
import type { G } from "../fx-kits";

/** How a still drawing is put, where not just as it was drawn. */
export interface PutHow {
  /** How much wider and higher than it was drawn (its lines too). */
  wider?: number;
  higher?: number;
  /** The one colour all of it is put in this time (its name need not say it). */
  color?: number;
}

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
   * can't be (Phaser's Canvas renderer, or another version's); one put in a
   * colour is given it to draw in. It leaves no fill or line style behind it.
   */
  put(
    g: G,
    name: Name,
    x: number,
    y: number,
    alpha: number,
    draw: (g: G, alpha: number, color: number) => void,
    { wider = 1, higher = 1, color = OWN_COLOURS }: PutHow = {},
  ) {
    if (alpha <= 0) return;
    const list = ownList(g);
    if (!list) {
      drawInPlace(g, x, y, wider, higher, (g) => draw(g, alpha, color));
      return;
    }
    let still = this.kept.get(name);
    if (!still) {
      // It draws into the layer; what it wrote there is taken out again.
      const from = list.length;
      draw(g, 1, color);
      still = cutStill(list.splice(from));
      if (this.kept.size >= this.most)
        this.kept.delete(this.kept.keys().next().value as Name);
      this.kept.set(name, still);
    }
    list.push(COMMAND.STILL, still.id, x, y, wider, higher, alpha, color);
  }
}

/** What `draw` draws round (0, 0), at (x, y), `wider` and `higher`: for a
 * renderer that can't keep it. */
export function drawInPlace(
  g: G,
  x: number,
  y: number,
  wider: number,
  higher: number,
  draw: (g: G) => void,
) {
  g.save();
  g.translateCanvas(x, y);
  g.scaleCanvas(wider, higher);
  draw(g);
  g.restore();
}
