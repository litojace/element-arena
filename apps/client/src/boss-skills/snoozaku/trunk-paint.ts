// Snoozaku's grown trunk in the smooth fur of its version 1 body: a tube of three
// flat colors with soft folds across it, and its rosy end.
import type Phaser from "phaser";
import { mix } from "../kit/motion";
import { DREAM } from "./palette";
import type { Node } from "./limb";
import { LIGHT, tube } from "./limb-tube";

/** A soft fold across its lit side, bowed toward the tip. */
function fold(g: Phaser.GameObjects.Graphics, a: Node, b: Node) {
  const way = Math.atan2(b.y - a.y, b.x - a.x),
    // Which of its two sides the light is on.
    lit = -Math.sin(way) * LIGHT.x + Math.cos(way) * LIGHT.y > 0 ? 1 : -1;
  g.lineStyle(2, DREAM.fur[0], 0.32 * a.out).beginPath();
  for (let i = 0; i <= 5; i++) {
    const across = lit * mix(0.9, -0.05, i / 5),
      bow = 0.3 * (1 - across ** 2),
      x = a.x + a.r * (Math.cos(way) * bow - Math.sin(way) * across),
      y = a.y + a.r * (Math.sin(way) * bow + Math.cos(way) * across);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.strokePath();
}
/** `shown` of its nodes, from the root: all of it, or the part over its face. */
export function paintTrunk(
  g: Phaser.GameObjects.Graphics,
  whole: readonly Node[],
  low: boolean,
  shown = whole.length,
) {
  const line = whole.slice(0, shown),
    tipped = shown === whole.length,
    /** One color of it. On its face it is the face's own: no line, no shade. */
    body = (
      color: number,
      part: (n: Node) => { r: number; shift?: number },
      alpha = 1,
    ) =>
      g.fillStyle(color, alpha).fillPoints(
        tube(
          line.map((n) => ({ ...n, shift: 0, ...part(n) })),
          tipped,
        ),
        true,
      );
  body(DREAM.line, ({ r, out }) => ({ r: r + 2.6 * out }));
  body(DREAM.fur[0], ({ r }) => ({ r }));
  body(DREAM.fur[1], ({ r, out }) => ({
    r: r * mix(1, 0.82, out),
    shift: 0.18 * out,
  }));
  if (!low)
    body(
      DREAM.fur[2],
      ({ r, out }) => ({ r: r * 0.28 * out, shift: 0.46 * out }),
      0.5,
    );
  const last = Math.min(line.length - 1, whole.length - 4);
  for (let i = 7; i < last; i += low ? 6 : 4) fold(g, line[i], line[i + 1]);
  if (!tipped) return;
  // The rosy end of it.
  const tip = line[line.length - 1];
  g.fillStyle(DREAM.rose, 1).fillCircle(tip.x, tip.y, tip.r * 0.62);
  g.fillStyle(DREAM.line, 0.8)
    .fillCircle(tip.x - tip.r * 0.22, tip.y, tip.r * 0.13)
    .fillCircle(tip.x + tip.r * 0.22, tip.y, tip.r * 0.13);
}
