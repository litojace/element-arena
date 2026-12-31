// Where a feature of a face shows in each view: the point of its skin there,
// and how much of the feature's width is left as the body turns.
import type { Placed } from "../kit/on-skin";
import { vec, type Vec, type View } from "../kit/view";
import { outOf, type Field } from "./field";

export interface Face {
  skin: Field;
  views: View[];
  /** Clear in front of the skin, and as far back as the face goes. */
  front: number;
  edge: number;
}
export type OnFace = (view: number, x: number, y: number) => Placed;

/** The skin straight behind a place on the face (x its left, y up). */
export function skinAt(
  { skin, front, edge }: Face,
  x: number,
  y: number,
): { p: Vec; n: Vec } {
  let z = front;
  while (z > edge && skin(x, y, z) > 0.05)
    z -= Math.max(0.1, skin(x, y, z) * 0.6);
  const p = vec(x, y, Math.max(edge, z));
  return { p, n: outOf(skin, p.x, p.y, p.z, 1) };
}
export const onFace =
  (face: Face): OnFace =>
  (view, x, y) => {
    const V = face.views[view],
      { p, n } = skinAt(face, x, y),
      at = V.at(p),
      l = Math.hypot(n.x, n.z) || 1,
      across = V.turn(vec(n.z / l, 0, -n.x / l));
    return {
      x: at.x,
      y: at.y,
      facing: V.turn(n).z,
      wide: Math.hypot(across.x, across.y),
      tilt: Math.atan2(-across.y, across.x),
    };
  };
