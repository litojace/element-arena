/**
 * The lashes of the eyes that have them, on the outer, upper edge: one place
 * for the open eye (styled-eye.ts), which has them all, and for an eye under
 * one of the story's lids (story-eye.ts), which has one, at the lid's end.
 */
import type { EyeStyle } from "../creature-design";

interface LashedEye {
  x: number;
  y: number;
  w: number;
  h: number;
  toNose: number;
}
/** Where a lash grows from, and where its tip is from there. */
interface Lash {
  x: number;
  y: number;
  dx: number;
  dy: number;
}
interface Lashes {
  /** The outermost first. */
  each: Lash[];
  color: string;
  width: number;
}

const n = (v: number) => +v.toFixed(2);

/** Its lashes, or none; `ink`: the eye's dark. */
export function lashesOf(
  style: EyeStyle,
  { x, y, w, h, toNose: k }: LashedEye,
  ink: string,
): Lashes | undefined {
  // Three, each pointing straight outward.
  if (style === "dewy")
    return {
      each: [0.35, 0.7, 1.05].map((t) => {
        const a = Math.PI + t,
          dx = k * Math.cos(a),
          dy = Math.sin(a);
        return { x: x + dx * w, y: y + dy * h, dx: dx * 5, dy: dy * 5 };
      }),
      color: ink,
      width: 2.6,
    };
  // Frosted.
  if (style === "frost")
    return {
      each: [
        [12, -9, 4, -3.5],
        [9, -12.5, 3, -4.2],
        [5, -14.5, 1.5, -4.6],
      ].map(([out, up, dx, dy]) => ({
        x: x - k * out!,
        y: y + up!,
        dx: -k * dx!,
        dy: dy!,
      })),
      color: "#e9fbff",
      width: 2.2,
    };
  return undefined;
}

export const drawLashes = ({ each, color, width }: Lashes) =>
  `<path d="${each.map(({ x, y, dx, dy }) => `M${n(x)} ${n(y)}l${n(dx)} ${n(dy)}`).join("")}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
