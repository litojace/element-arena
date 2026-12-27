import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { goldLine } from "../../vestment/porcelain";
import { hue, lozenge } from "./glass";
import { INK, WARE } from "./ware";

/**
 * The kaleidoscope: a wheel of loose glass between mirrors, so that every
 * wedge of it shows the same pattern, turned about and back. Seven wedges, a
 * shard of glass standing out of the rim over each but the top one, where the
 * halo is. Its middle is on (0, 0).
 */
const WEDGES = 7;
/** Half a wedge, from the middle of it to the mirror. */
const HALF = Math.PI / WEDGES;
/** Points down the middle of a wedge, and down the mirror beside it. */
const MIDDLE = [17, 38, 63],
  MIRROR = [17, 31, 48, 61];
type Corner = readonly ["middle" | "mirror", number];
const PANES: readonly {
  color: string;
  corners: readonly [Corner, Corner, Corner];
}[] = [
  {
    color: hue(0),
    corners: [
      ["middle", 0],
      ["mirror", 0],
      ["mirror", 1],
    ],
  },
  {
    color: WARE.white,
    corners: [
      ["middle", 0],
      ["mirror", 1],
      ["middle", 1],
    ],
  },
  {
    color: hue(4),
    corners: [
      ["middle", 1],
      ["mirror", 1],
      ["mirror", 2],
    ],
  },
  {
    color: hue(2),
    corners: [
      ["middle", 1],
      ["mirror", 2],
      ["middle", 2],
    ],
  },
  {
    color: hue(5),
    corners: [
      ["middle", 2],
      ["mirror", 2],
      ["mirror", 3],
    ],
  },
];
const spot = (r: number, angle: number) =>
  `${(Math.sin(angle) * r).toFixed(1)} ${(-Math.cos(angle) * r).toFixed(1)}`;
/** One pane in the half wedge on that side of wedge `i`'s middle. */
const pane = (
  corners: readonly [Corner, Corner, Corner],
  i: number,
  side: number,
) => {
  const at = corners.map(([on, n]) =>
    on === "middle"
      ? spot(MIDDLE[n]!, 2 * HALF * i)
      : spot(MIRROR[n]!, HALF * (2 * i + side)),
  );
  return `M${at.join("L")}Z`;
};
const every = <T>(make: (i: number) => T) =>
  Array.from({ length: WEDGES }, (_, i) => make(i));
const RIM = `M${every((i) => `${spot(MIDDLE[2]!, 2 * HALF * i)}L${spot(MIRROR[3]!, HALF * (2 * i + 1))}`).join("L")}Z`;

export const kaleidoscope = (k: Kit) => {
  const both = PANES.map(({ corners }) =>
      every((i) => pane(corners, i, -1) + pane(corners, i, 1)).join(""),
    ),
    lit = PANES.map(({ corners }) =>
      every((i) => pane(corners, i, -1)).join(""),
    ).join("");
  return (
    every((i) =>
      i === 0
        ? ""
        : group(
            line("M0 -84L9 -68L0 -52L-9 -68Z", INK, 5) +
              goldLine("M0 -84L9 -68L0 -52L-9 -68Z", 2.4) +
              lozenge([0, -68], 7.4, 14, hue(i)),
            `rotate(${((i * 360) / WEDGES).toFixed(2)})`,
          ),
    ).join("") +
    line(RIM, INK, 8) +
    PANES.map(({ color }, i) => flat(both[i]!, color)).join("") +
    // One mirror of each pair throws the light back, the other keeps it.
    flat(lit, "#ffffff", 0.36) +
    line(both.join(""), "#b0741c", 1.5) +
    goldLine(RIM, 3.6) +
    dot(0, 0, 18, 18, "#8f5516") +
    dot(0, 0, 16.4, 16.4, "#eab03a") +
    dot(
      0,
      0,
      13,
      13,
      k.radial(
        "hub",
        [-3, -4, 16],
        [
          [0, "#ffffff"],
          [0.5, WARE.light],
          [1, WARE.glaze],
        ],
      ),
    )
  );
};
