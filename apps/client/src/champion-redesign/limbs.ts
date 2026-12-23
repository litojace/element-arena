import {
  dot,
  flat,
  line,
  mirroredPath,
  ribbon,
  ribbonEdge,
  type definitions,
} from "./kit";

/**
 * Feet and arms the cast shares: soft, short, one light on top and a shade
 * below. A champion whose limbs are part of its idea draws its own.
 */
type Kit = ReturnType<typeof definitions>;
export interface LimbTones {
  top: string;
  base: string;
  shade: string;
  ink: string;
}
const tone = (k: Kit, name: string, t: LimbTones, y0: number, y1: number) =>
  k.linear(
    name,
    [96, y0, 104, y1],
    [
      [0, t.top],
      [0.5, t.base],
      [1, t.shade],
    ],
  );

/** A foot standing at x: `half` wide each side, with `toes` creases. */
export function foot(k: Kit, t: LimbTones, x: number, half = 15, toes = 2) {
  const w = half;
  const creases = Array.from({ length: toes }, (_, i) => {
    const at = x + ((i + 1) / (toes + 1) - 0.5) * w * 1.7;
    return `M${at.toFixed(1)} 171v5`;
  }).join("");
  return (
    k.form(
      `M${x - w * 0.3} 147Q${x - w * 0.9} 150 ${x - w} 167Q${x - w * 0.95} 176.5 ${x} 176.5Q${x + w * 0.95} 176.5 ${x + w} 167Q${x + w * 0.9} 150 ${x + w * 0.3} 147Z`,
      tone(k, "foot", t, 150, 178),
      flat(`M${x - w} 150H${x + w}V158Q${x} 163 ${x - w} 158Z`, t.shade, 0.4),
    ) + line(creases, t.ink, 1.8, 0.7)
  );
}

/** A path given for the viewer's right, or the same on the left. */
export const sided = (out: number) => (d: string) =>
  out > 0 ? d : mirroredPath(d);

/**
 * An arm drawn from its own shape, open at the shoulder, where it grows out
 * of the body: `edge` is the line from the shoulder round the hand and back.
 */
export const arm = (
  k: Kit,
  t: LimbTones,
  name: string,
  edge: string,
  inner = "",
) => k.form(`${edge}Z`, tone(k, name, t, 116, 158), inner, { outline: edge });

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
