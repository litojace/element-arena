import { dot, mirroredPath, ribbon, ribbonEdge, type definitions } from "./kit";

/** What the cast's limbs share: a side given once, and a tail along a spine. */
type Kit = ReturnType<typeof definitions>;

/** A path given for the viewer's right, or the same on the left. */
export const sided = (out: number) => (d: string) =>
  out > 0 ? d : mirroredPath(d);

/**
 * A tail along a spine of [x, y, half width], with no line across its root:
 * from behind it lies on the body, and grows out of it. `root` is the color it
 * grows out of there: a cap of it closes the seam. A back that is not one flat
 * color needs no cap, but a `fill` that starts clear and lets the back through.
 */
export const tailOf = (
  k: Kit,
  spine: readonly (readonly [number, number, number])[],
  fill: string,
  inner = "",
  root?: string,
) => {
  const [x, y, half] = spine[0];
  return (
    k.form(ribbon(spine), fill, inner, {
      outline: ribbonEdge(spine, root ? [0, 1] : [0, 0]),
    }) + (root ? dot(x, y, half + 0.8, half + 0.8, root) : "")
  );
};
