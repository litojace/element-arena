// The rope laid from node to node: a whole turn of it where it runs straight,
// four short pieces where it bends, so no turn of it shows a cut end.
import type { Stage } from "../kit/stage";
import { layAlong, type Node } from "./current";

/** A turn of the rope as painted (px), and in how many pieces it bends. */
export const TURN = 56;
const PIECES = 4;
/** Turned more than this from one turn to the next, it is laid in pieces. */
const BENDS = 0.12;

const heading = (a: Node, b: Node) =>
  Math.atan2(b.y - b.up - (a.y - a.up), b.x - a.x);
/** How sharply it turns at a node; its two ends don't. */
function bendAt(nodes: readonly Node[], i: number) {
  if (i < 1 || i > nodes.length - 2) return 0;
  const by = heading(nodes[i], nodes[i + 1]) - heading(nodes[i - 1], nodes[i]);
  return Math.abs(Math.atan2(Math.sin(by), Math.cos(by)));
}
/** From node `i` to the next as one smooth curve through its neighbors. */
function curved(nodes: readonly Node[], i: number, stiff: boolean): Node[] {
  const a = nodes[i],
    b = nodes[i + 1],
    before = nodes[i - 1],
    after = nodes[i + 2],
    along = (of: (n: Node) => number, k: number) => {
      const out = before ? (of(b) - of(before)) / 2 : of(b) - of(a),
        // It meets a stiff piece squarely.
        into = !after
          ? of(b) - of(a)
          : stiff
            ? of(after) - of(b)
            : (of(after) - of(a)) / 2;
      return (
        (2 * k ** 3 - 3 * k ** 2 + 1) * of(a) +
        (k ** 3 - 2 * k ** 2 + k) * out +
        (3 * k ** 2 - 2 * k ** 3) * of(b) +
        (k ** 3 - k ** 2) * into
      );
    };
  return Array.from({ length: PIECES + 1 }, (_, n) => ({
    x: along((p) => p.x, n / PIECES),
    y: along((p) => p.y, n / PIECES),
    up: along((p) => p.up, n / PIECES),
  }));
}
/** `run`: how far its strands have run; `frayed`: its last turn is undone. */
export function layRope(
  stage: Stage,
  nodes: readonly Node[],
  run: number,
  alpha: number,
  frayed = false,
) {
  const way = run % PIECES,
    last = nodes.length - 2;
  for (let i = 0; i <= last; i++) {
    const loose = frayed && i === last,
      bends = Math.max(bendAt(nodes, i), bendAt(nodes, i + 1)) > BENDS;
    if (bends && !loose)
      layAlong(
        stage,
        curved(nodes, i, frayed && i === last - 1),
        TURN / PIECES,
        (n) => `bit-${(way - n + PIECES) % PIECES}`,
        { alpha },
      );
    else
      layAlong(
        stage,
        [nodes[i], nodes[i + 1]],
        TURN,
        () => `${loose ? "fray" : "rope"}-${way}`,
        { alpha },
      );
  }
}
