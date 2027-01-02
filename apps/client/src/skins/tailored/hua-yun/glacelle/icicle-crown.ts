import { dot, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { ICE, INK, SILVER } from "./cloth";

/** A crown of icicles, tall in the middle, on a thin silver band. */
interface Fit {
  /** The band's two ends and its middle. */
  band: readonly [Pt, Pt, Pt];
  spikes: readonly (readonly [
    x: number,
    y: number,
    tall: number,
    lean: number,
    /** How much of its width shows; 1, all of it, where left out. */
    wide?: number,
  ])[];
  /** The pearl at its front, seen from here. */
  pearl?: { at: Pt; wide: number; turn: number };
}
const FIT: Record<RedesignView, Fit> = {
  down: {
    band: [
      [70, 63],
      [100, 53],
      [130, 63],
    ],
    spikes: [
      [82, 57, 15, -14],
      [118, 57, 15, 14],
      [91, 54.6, 22, -6],
      [109, 54.6, 22, 6],
      [100, 54, 31, 0],
    ],
  },
  left: {
    band: [
      [70, 62],
      [96, 58],
      [124, 60.6],
    ],
    // The tallest stands at the brow, edge on; the others follow the band round
    // the near side, and the far ones show past them.
    spikes: [
      [80, 56, 22, -12, 0.6],
      [93, 56, 15, -3, 0.7],
      [73, 59.4, 31, -20, 0.62],
      [84.6, 59.4, 22, -9, 0.84],
      [101, 59, 15, 3],
    ],
    pearl: { at: [70.4, 62.6], wide: 0.68, turn: 24 },
  },
  up: {
    band: [
      [70, 58],
      [100, 66],
      [130, 58],
    ],
    spikes: [
      [82, 60, 15, -14],
      [118, 60, 15, 14],
      [91, 61.6, 22, -6],
      [109, 61.6, 22, 6],
      [100, 62, 31, 0],
    ],
  },
};
const spike = (
  k: Kit,
  i: number,
  [x, y, tall, lean, wide]: Fit["spikes"][number],
) =>
  `<g transform="translate(${x} ${y}) rotate(${lean})${wide ? ` scale(${wide} 1)` : ""}">${k.form(
    `M-5 2L-3.6 ${-tall * 0.62}L0 ${-tall}L4 ${-tall * 0.56}L5 2Z`,
    k.linear(
      `spike${i}`,
      [-5, -tall, 5, 0],
      [
        [0, ICE.lit],
        [0.5, ICE.base],
        [1, ICE.deep],
      ],
    ),
    line(
      `M0.6 ${-tall + 2}L-0.6 2M-3.4 ${-tall * 0.6}L-0.4 ${-tall * 0.4}L3.8 ${-tall * 0.54}`,
      "#ffffff",
      1,
      0.9,
    ),
  )}</g>`;
const pearlAt = (x: number, y: number, wide: number) =>
  dot(x, y, 5 * wide, 5, INK) +
  lit(dot(x, y, 3.6 * wide, 3.6, "#fff0bd"), "#ffd98a", "pulse");
export const icicleCrown = (dir: RedesignView) => (k: Kit) => {
  const { band, spikes, pearl } = FIT[dir],
    [[ax, ay], [mx, my], [bx, by]] = band,
    d = `M${ax} ${ay}Q${mx} ${2 * my - (ay + by) / 2} ${bx} ${by}`;
  return (
    spikes.map((s, i) => spike(k, i, s)).join("") +
    line(d, INK, 8.4) +
    line(d, SILVER.deep, 5) +
    line(d, SILVER.base, 3.6) +
    line(d, "#ffffff", 1.1) +
    (dir === "up"
      ? ""
      : pearl
        ? group(
            pearlAt(0, 0, pearl.wide),
            `translate(${pearl.at.join(" ")}) rotate(${pearl.turn})`,
          )
        : pearlAt(mx, my + 0.4, 1))
  );
};
