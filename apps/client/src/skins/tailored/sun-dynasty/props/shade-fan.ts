import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD } from "../metal";
import { ostrichPlume, type OstrichPlume } from "./ostrich-plume";

/**
 * The great shade: ostrich plumes set in a half circle of gilded wood, on a
 * long pole. It keeps the sun off whoever walks beside it.
 */
export interface ShadeFan {
  foot: Pt;
  /** Where the half circle sits on the pole. */
  neck: Pt;
  /** Two colors of plumes, by turns. */
  tones: readonly [OstrichPlume["tones"], OstrichPlume["tones"]];
  inlay: string;
  ink: string;
  size?: number;
}
/** How far each plume leans, the outer ones first: the middle one lies on top. */
const LEANS = [-74, 74, -50, 50, -25, 25, 0] as const;
const PLUME = { root: 9, tip: 34 };
export const shadeFan = (
  k: Kit,
  { foot, neck: [nx, ny], tones, inlay, ink, size = 1 }: ShadeFan,
) => {
  const pole = `M${foot.join(" ")}L${nx} ${ny}`,
    lean = (Math.atan2(nx - foot[0], foot[1] - ny) * 180) / Math.PI;
  const plumes = LEANS.map((turn, i) => {
    const way = Math.sign(turn),
      art = ostrichPlume(k, `shade${i}`, {
        run: [
          [0, -PLUME.root],
          [0, -PLUME.root - 12],
          [way * 1.4, -PLUME.tip + 4],
          [way * 3.6, -PLUME.tip],
        ],
        half: [3.2, 7, 5.4],
        tones: tones[Math.abs(turn) === 25 || Math.abs(turn) === 74 ? 1 : 0],
        locks: 4,
      });
    return `<g transform="rotate(${turn})">${art}</g>`;
  }).join("");
  const half = "M-13.6 1.6Q-13.6 -13 0 -13Q13.6 -13 13.6 1.6Q0 5.4 -13.6 1.6Z";
  return (
    line(pole, ink, 6.4) +
    line(pole, GOLD.deep, 4) +
    `<g transform="translate(-.6 0)">${line(pole, GOLD.base, 2.6)}${line(pole, GOLD.lit, 0.9, 0.95)}</g>` +
    `<g transform="translate(${nx} ${ny}) rotate(${lean.toFixed(1)}) scale(${size})">${
      plumes +
      k.form(
        half,
        k.linear(
          "shadehead",
          [-12, -12, 12, 3],
          [
            [0, GOLD.lit],
            [0.45, GOLD.base],
            [1, GOLD.deep],
          ],
        ),
        line("M-10 0.6Q-10 -9.6 0 -9.6Q10 -9.6 10 0.6", inlay, 2.6) +
          dot(0, -2, 3.8, 3.8, ink) +
          dot(0, -2, 2.8, 2.8, inlay) +
          dot(-0.8, -2.9, 0.9, 0.8, "#ffffff", 0.9),
      )
    }</g>`
  );
};
