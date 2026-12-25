// Rings laid on the floor. Phaser strokes a circle as thick lines, end over
// end: see-through, each joint shows as a dark seam across the ring. These are
// cut into pieces that meet and never lie on each other, and leave out those
// that are off screen: most of a ring that has run far. They are also far
// lighter: a stroked line has a joint at each of its points. What is left of
// their cost is their triangles, more than the floor they cover: as few pieces
// as look round, and a narrow band over a wide one rather than two beside it.
import { TAU } from "./motion";
import { sidesOf } from "./round";
import type { Stage } from "./stage";

type View = Pick<Stage, "fx" | "sees">;
/** Its edge may stray this far from a true circle (px): under a screen's own. */
const STRAY = 0.5,
  LEAST = 20;
const piecesOf = (r: number) => Math.max(LEAST, sidesOf(r, TAU, STRAY));

/** The corners of a piece: outer and inner where it starts, then where it ends. */
type Piece = [number, number, number, number, number, number, number, number];
/** The pieces in view of a ring between two edges, each told by its angle. */
function* piecesInView(
  stage: View,
  x: number,
  y: number,
  inner: (a: number) => number,
  outer: (a: number) => number,
  pieces: number,
): Generator<Piece> {
  const at = (a: number, r: number) =>
      [x + Math.cos(a) * r, y + Math.sin(a) * r] as const,
    ends = (i: number) => {
      const a = (i / pieces) * TAU;
      return [...at(a, outer(a)), ...at(a, inner(a))] as const;
    };
  let from = ends(0);
  for (let i = 1; i <= pieces; i++) {
    const to = ends(i),
      // Its middle, and from there to its farthest corner and a little over.
      mx = (from[0] + from[2] + to[0] + to[2]) / 4,
      my = (from[1] + from[3] + to[1] + to[3]) / 4,
      far = Math.max(
        Math.hypot(from[0] - mx, from[1] - my),
        Math.hypot(from[2] - mx, from[3] - my),
      );
    if (stage.sees(mx, my, far + 2)) yield [...from, ...to];
    from = to;
  }
}
/** From `middle - wide / 2` to `middle + wide / 2` (px) round (x, y). */
export function drawBand(
  stage: View,
  x: number,
  y: number,
  middle: number,
  wide: number,
  color: number,
  alpha: number,
  /** The floor layer it goes on. */
  g = stage.fx.floorSolid,
) {
  const inner = Math.max(0, middle - wide / 2),
    outer = middle + wide / 2;
  g.fillStyle(color, alpha);
  for (const [ax, ay, dx, dy, bx, by, cx, cy] of piecesInView(
    stage,
    x,
    y,
    () => inner,
    () => outer,
    piecesOf(outer),
  )) {
    g.fillTriangle(ax, ay, bx, by, cx, cy);
    if (inner) g.fillTriangle(ax, ay, cx, cy, dx, dy);
  }
}
/** A band that is `alpha` strong at its outer edge and gone at its inner one. */
export function drawFade(
  stage: View,
  x: number,
  y: number,
  inner: number,
  outer: number,
  color: number,
  alpha: number,
  g = stage.fx.floorSolid,
) {
  // Where it would start behind the middle it has less room, and is weaker.
  const full = outer - inner,
    from = Math.max(0, inner),
    least = (alpha * (from - inner)) / full;
  if (outer <= from) return;
  const pieces = [
    ...piecesInView(
      stage,
      x,
      y,
      () => from,
      () => outer,
      piecesOf(outer),
    ),
  ];
  // Two corners on its outer edge and one on its inner, then the other way.
  g.fillGradientStyle(color, color, color, color, alpha, alpha, least, least);
  for (const [ax, ay, , , bx, by, cx, cy] of pieces)
    g.fillTriangle(ax, ay, bx, by, cx, cy);
  if (!from) return;
  g.fillGradientStyle(color, color, color, color, alpha, least, least, least);
  for (const [ax, ay, dx, dy, , , cx, cy] of pieces)
    g.fillTriangle(ax, ay, cx, cy, dx, dy);
}
/** A band as wide all the way round, whose middle wavers with the angle. */
export function drawWavy(
  stage: View,
  x: number,
  y: number,
  middle: (a: number) => number,
  wide: number,
  pieces: number,
  color: number,
  /** How strong it is about (x, y). */
  alphaAt: (x: number, y: number) => number,
  g = stage.fx.floorSolid,
) {
  let now = -1;
  for (const [ax, ay, dx, dy, bx, by, cx, cy] of piecesInView(
    stage,
    x,
    y,
    (a) => Math.max(0, middle(a) - wide / 2),
    (a) => middle(a) + wide / 2,
    pieces,
  )) {
    const alpha = alphaAt((ax + cx) / 2, (ay + cy) / 2);
    if (alpha <= 0) continue;
    if (alpha !== now) g.fillStyle(color, alpha);
    now = alpha;
    g.fillTriangle(ax, ay, bx, by, cx, cy);
    g.fillTriangle(ax, ay, cx, cy, dx, dy);
  }
}
