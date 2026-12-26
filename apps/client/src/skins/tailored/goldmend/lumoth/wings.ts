import { flat, group, line } from "../../../../champion-redesign/kit";
import { paired } from "../../pair";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { beads, goldLine } from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/**
 * Its own moth wings made lampshades: panes of thin ware between ribs of gold,
 * lit from inside, a scallop between every two ribs; beads hang from them at
 * Stage III.
 */
type Edge = readonly (readonly [number, number])[];
/** Where each rib of a wing ends, from the root at (112, 130). */
const UPPER: Edge = [
  [140, 70],
  [158, 58],
  [176, 62],
  [181, 82],
  [176, 102],
  [160, 118],
];
const LOWER: Edge = [
  [164, 122],
  [178, 134],
  [177, 150],
  [164, 164],
  [146, 166],
  [128, 154],
];
const ROOT = [112, 131] as const;
const n = (v: number) => v.toFixed(1);
/** The edge of a shade: a scallop from each rib's end to the next. */
const scallops = (edge: Edge, out: number) =>
  edge
    .slice(1)
    .map(([x, y], i) => {
      const [a, b] = edge[i]!,
        mx = (a + x) / 2 - ROOT[0],
        my = (b + y) / 2 - ROOT[1];
      return `Q${n(ROOT[0] + mx * out)} ${n(ROOT[1] + my * out)} ${x} ${y}`;
    })
    .join("");
const shade = (k: Kit, name: string, edge: Edge, tinted: number) => {
  const [first] = edge,
    d = `M${ROOT.join(" ")}L${first!.join(" ")}${scallops(edge, 1.2)}Z`;
  // Every other pane is glazed.
  const panes = edge
    .slice(1)
    .map(([x, y], i) =>
      i % 2 === tinted
        ? flat(
            `M${ROOT.join(" ")}L${edge[i]!.join(" ")}Q${n(ROOT[0] + ((edge[i]![0] + x) / 2 - ROOT[0]) * 1.2)} ${n(ROOT[1] + ((edge[i]![1] + y) / 2 - ROOT[1]) * 1.2)} ${x} ${y}Z`,
            WARE.glaze,
            0.72,
          )
        : "",
    )
    .join("");
  return (
    k.form(
      d,
      k.radial(
        name,
        [118, 124, 76],
        [
          [0, "#fff3b0"],
          [0.3, "#fff9da"],
          [0.62, WARE.white],
          [1, WARE.shade],
        ],
      ),
      panes +
        flat(
          `M${ROOT.join(" ")}m-44 0a44 44 0 1 0 88 0a44 44 0 1 0 -88 0Z`,
          k.radial(
            `${name}lit`,
            [114, 128, 44],
            [
              [0, "#ffe58a", 0.95],
              [1, "#ffe58a", 0],
            ],
          ),
        ) +
        line(d, WARE.pool, 7, 0.45) +
        goldLine(d, 3),
    ) +
    goldLine(
      edge.map(([x, y]) => `M${ROOT.join(" ")}L${x} ${y}`).join(""),
      1.6,
    ) +
    beads(edge, 2.6)
  );
};
/** Strings of beads from the ribs of the upper shade, straight down. */
const fringe = (edge: Edge, long: number) =>
  edge
    .map(([x, y]) => {
      const d = `M${x} ${y + 2}V${y + long}`;
      return (
        line(d, INK, 3) +
        line(d, "#eab03a", 1.4) +
        beads(
          [
            [x, y + long * 0.5],
            [x, y + long],
          ],
          2.2,
        )
      );
    })
    .join("");
const SIZE = [1, 1.1, 1.26] as const,
  /** In profile a wing reaches further out of the picture. */
  SIDE = [1, 1.1, 1.2] as const;
const grown = (art: string, size: number) =>
  group(art, `translate(112 131) scale(${size}) translate(-112 -131)`);
const lower = (k: Kit, name: string, stage: number) =>
  (stage < 3 ? "" : fringe(LOWER.slice(1, 3), 12)) +
  shade(k, `${name}l`, LOWER, 1);
const upper = (k: Kit, name: string, stage: number) =>
  (stage < 2 ? "" : fringe(UPPER.slice(2, 5), stage < 3 ? 9 : 13)) +
  shade(k, `${name}u`, UPPER, 0);
export const wings = ({ dir, stage }: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) => {
    if (dir === "left")
      return grown(
        group(lower(k, "n", stage), "translate(-5 1) rotate(-3 112 130)") +
          group(upper(k, "n", stage), "translate(-4 2) rotate(17 112 130)"),
        SIDE[stage - 1]!,
      );
    const one = (name: string) =>
      grown(lower(k, name, stage) + upper(k, name, stage), SIZE[stage - 1]!);
    return paired(dir, one("r"), one("l"));
  },
});
