import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * A stand-up collar round the neck, under the head: a soft band open a little
 * in front, its lining in sight there. Behind it is whole.
 */
export interface StandCollar {
  cloth: Fabric;
  lining: string;
  /** How tall it stands, and half its opening in front. */
  tall?: number;
  gap?: number;
  /** Along its lower edge. */
  edge?: string;
}
/** The line it is sewn on, from the viewer's left. */
const NECK: Record<RedesignView, readonly Pt[]> = {
  down: [
    [71, 114],
    [83, 121.4],
    [100, 124.6],
    [117, 121.4],
    [129, 114],
  ],
  left: [
    [74, 114],
    [81, 120.4],
    [95, 124],
    [112, 121.4],
    [125, 113.6],
  ],
  up: [
    [71, 113.6],
    [84, 119.6],
    [100, 121.6],
    [116, 119.6],
    [129, 113.6],
  ],
};
/** Where it opens, in profile turned away. */
const OPENS = { down: 100, left: 82 } as const;

export const standCollar = (
  k: Kit,
  dir: RedesignView,
  { cloth, lining, tall = 11, gap = 5, edge }: StandCollar,
) => {
  const foot = NECK[dir],
    top = foot.map(([x, y]): Pt => [100 + (x - 100) * 1.02, y - tall]);
  const band = `${smooth(foot, false)}${smooth([...top].reverse(), false).replace("M", "L")}Z`;
  const whole = k.form(
    band,
    clothFill(k, "collar", cloth, [72, 112, 128, 122]),
    flat("M60 90H140V112H60Z", cloth.deep, 0.5) +
      (edge ? line(smooth(foot, false), edge, 4) : ""),
  );
  if (dir === "up") return whole;
  const x = OPENS[dir],
    low = dir === "down" ? 126 : 123;
  return (
    whole +
    k.form(
      `M${x - gap} 106L${x} ${low}L${x + gap} 106Z`,
      lining,
      flat("M60 90H140V115H60Z", cloth.deep, 0.35),
      { extra: "" },
    )
  );
};
