/** Things on the roof that are as thick as they are: a box turned about an
 *  upright line, and those of its sides that the eye sees. */
import type { Lens, Place } from "../../ep2/kitchen/lens";
import type { Corners } from "../../ep2/kitchen/surfaces";
import type { Spot } from "../roof-map";
import { nearOf, type Piece } from "./near";

/** An upright line, and which way from it `along` goes. A box's `out` is a
 *  quarter turn from that, toward us for one that lies along the wall from
 *  right to left. */
export interface Hung extends Spot {
  along: Spot;
}
/** On what hangs there: along it, out from it, up. */
type On = (along: number, out: number, up: number) => Place;
export const onHung =
  ({ x, y, along: way }: Hung): On =>
  (along, out, up) => ({
    x: x + way.x * along + way.y * out,
    y: y + way.y * along - way.x * out,
    up,
  });

type Span = readonly [from: number, to: number];
export interface Box {
  along: Span;
  out: Span;
  up: Span;
}
/** Their paintings, each with its left at the far end of `along`; an end's left
 *  is its outer side. */
export interface Sides {
  outer: HTMLCanvasElement;
  inner: HTMLCanvasElement;
  /** Where `along` ends, and where it starts. */
  end: HTMLCanvasElement;
  start: HTMLCanvasElement;
  top: HTMLCanvasElement;
}

/** Whether the eye is on that side of the plane through these corners; `inside`
 *  is any spot on its other side. */
function faces([a, b, , d]: Corners, inside: Place, eye: Place) {
  const from = (p: Place) => [p.x - a.x, p.y - a.y, p.up - a.up];
  const [ux, uy, uz] = from(b),
    [vx, vy, vz] = from(d),
    normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const side = (p: Place) =>
    from(p).reduce((sum, v, i) => sum + v * normal[i], 0);
  return side(eye) * side(inside) < 0;
}
/** The sides of it that are seen: none hides another. */
export function boxSeen(
  lens: Lens,
  hung: Hung,
  { along: [a0, a1], out: [o0, o1], up: [foot, top] }: Box,
  sides: Sides,
  /** Its painter's place, for all of it: where it hangs, if not said. */
  near = nearOf(lens, hung.x, hung.y),
): Piece[] {
  const on = onHung(hung);
  const upright = (
    [a, o]: readonly [number, number],
    [b, p]: readonly [number, number],
  ): Corners => [on(a, o, top), on(b, p, top), on(b, p, foot), on(a, o, foot)];
  const inside = on((a0 + a1) / 2, (o0 + o1) / 2, (foot + top) / 2);
  const all: readonly (readonly [HTMLCanvasElement, Corners])[] = [
    [
      sides.top,
      [on(a1, o0, top), on(a0, o0, top), on(a0, o1, top), on(a1, o1, top)],
    ],
    [sides.start, upright([a0, o1], [a0, o0])],
    [sides.inner, upright([a1, o0], [a0, o0])],
    [sides.outer, upright([a1, o1], [a0, o1])],
    [sides.end, upright([a1, o1], [a1, o0])],
  ];
  return all
    .filter(([, corners]) => faces(corners, inside, lens.eye))
    .map(([art, corners]) => ({ art, corners, near }));
}
