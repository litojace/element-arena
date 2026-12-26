import { dot, line } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { canopy, type Canopy } from "./canopy";

/**
 * A small open umbrella, drawn upright on its shaft from (0, 0), where its
 * crook begins.
 */
export interface Umbrella extends Pick<Canopy, "panels"> {
  handle: Fabric;
  ink: string;
  radius: number;
}
const n = (v: number) => +v.toFixed(1);

export const umbrella = (
  k: Kit,
  long: number,
  { panels, handle, ink, radius }: Umbrella,
) => {
  const tall = radius * 0.82,
    foot = -long + tall * 0.62,
    top = foot - tall;
  const crook = `M0 ${n(foot)}V-3.4Q0 3.6 4.6 3.6Q9 3.6 9 -1`,
    ferrule = `M0 ${n(top + 1)}V${n(top - 5)}`;
  return (
    // Its tip, and the shaft with its crook below the paw.
    line(ferrule, ink, 5) +
    line(ferrule, handle.base, 2.6) +
    line(crook, ink, 5.4) +
    line(crook, handle.base, 2.8) +
    line(`M-.7 ${n(foot + 6)}V-4`, handle.light, 0.9, 0.9) +
    canopy(k, {
      at: [0, foot],
      half: radius,
      tall,
      bow: radius * 0.13,
      scallop: radius * 0.15,
      inside: radius * 0.44,
      panels,
    }) +
    // The shaft again, where it goes up into the dark inside.
    line(`M0 ${n(foot + radius * 0.2)}V${n(foot + radius * 0.1)}`, ink, 5.4) +
    line(
      `M0 ${n(foot + radius * 0.24)}V${n(foot + radius * 0.1)}`,
      handle.base,
      2.8,
    ) +
    dot(0, n(top + 0.6), 3.2, 1.8, panels[0].deep)
  );
};
