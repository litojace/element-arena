import { flat, line, smooth, type Pt } from "../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../fabric";
import type { Kit } from "../types";

/**
 * A close cap of white linen, sewn from gores and drawn down over the crown
 * of the head to a band above the brow.
 */
export interface LinenCap {
  /** The head's outline, grown by the thickness of the cloth. */
  over: string;
  /** Where the band runs, a little past both sides of the head. */
  foot: readonly Pt[];
  /** The seams between the gores. */
  seams: string;
  cloth: Fabric;
  band: Fabric;
  ink: string;
}
export const linenCap = (
  k: Kit,
  { over, foot, seams, cloth, band, ink }: LinenCap,
) => {
  const d = smooth(foot, false),
    above = `${d}V-10H20V${foot[0][1]}Z`,
    raised = (by: number, art: string) =>
      `<g transform="translate(0 ${by})">${art}</g>`;
  return (
    k.cut(
      k.form(
        over,
        clothFill(k, "linencap", cloth, [62, 44, 142, 78]),
        line(seams, cloth.deep, 1.5, 0.85) +
          raised(0.4, line(seams, "#ffffff", 0.8, 0.8)) +
          flat(
            over,
            k.radial(
              "linencaplight",
              [82, 46, 78],
              [
                [0, "#ffffff", 0.5],
                [0.42, "#ffffff", 0],
                [0.62, cloth.deep, 0],
                [1, cloth.deep, 0.6],
              ],
            ),
          ) +
          raised(-4.6, line(d, cloth.deep, 5, 0.5)),
      ),
      above,
    ) +
    k.cut(line(d, ink, 9.4), over) +
    k.cut(
      line(d, band.deep, 6.2) +
        raised(-0.7, line(d, band.base, 4.8)) +
        raised(-2.2, line(d, band.light, 1.2, 0.95)),
      over,
    ) +
    // The outline goes on down past the band's two ends.
    k.cut(line(over, ink, 2.1), raisedPath(foot, 4.6))
  );
};
const raisedPath = (foot: readonly Pt[], down: number) => {
  const run = foot.map(([x, y]): Pt => [x, y + down]);
  return `${smooth(run, false)}V-10H20V${run[0][1]}Z`;
};
