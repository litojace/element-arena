import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { CREAM, STRIPE } from "./cloth";

/**
 * A towel folded flat and laid on the crown of its head, as bathers keep
 * theirs dry: its two layers show at the edge, and both ends sag with the skull.
 */
const FOOT = 60;
const n = (v: number) => +v.toFixed(1);
/** How far its two ends hang below its middle. */
const SAG = 8;
export const towel = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("sunbara", dir, FOOT),
    m = n((a + b) / 2),
    half = Math.min((b - a) / 2, dir === "left" ? 33 : 37);
  const x = (share: number) => n(m + half * share);
  const layer = (name: string, y: number, share: number, tall: number) => {
    const foot = y + tall;
    return k.form(
      `M${x(-share)} ${y + 1}Q${x(-0.5)} ${y - SAG} ${m} ${y - SAG}Q${x(0.5)} ${y - SAG} ${x(share)} ${y + 1}Q${x(share + 0.1)} ${y + tall * 0.6} ${x(share)} ${foot}Q${x(0.5)} ${foot - SAG + 1} ${m} ${foot - SAG + 1}Q${x(-0.5)} ${foot - SAG + 1} ${x(-share)} ${foot}Q${x(-share - 0.1)} ${y + tall * 0.6} ${x(-share)} ${y + 1}Z`,
      clothFill(k, name, CREAM, [x(-share), y - 6, x(share), foot]),
      line(
        [0.5, 0.64]
          .map(
            (u) =>
              `M${x(u - 0.02)} ${y - 14}Q${x(u + 0.05)} ${y} ${x(u + 0.03)} ${foot + 4}`,
          )
          .join(""),
        STRIPE,
        2.8,
      ) +
        flat(
          `M${x(-1.2)} ${foot - 3}Q${m} ${foot - SAG * 1.9} ${x(1.2)} ${foot - 3}V${foot + 5}H${x(-1.2)}Z`,
          CREAM.deep,
          0.5,
        ),
    );
  };
  return `<g data-hat="worn">${layer("under", FOOT - 7, 1, 9) + layer("over", FOOT - 14, 0.96, 9)}</g>`;
};
