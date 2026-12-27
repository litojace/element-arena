import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { twistedCord } from "../../edging";
import { headShade } from "../../folds";
import type { Kit } from "../../types";
import { lacedPlates } from "../laced-plates";
import { CREAM, INK, PLATES, SHADE, VERMILION } from "./cloth";

/**
 * The cuirass (dō), tied at the waist, and the panels (kusazuri) that hang
 * from it all round, each on its own so that legs can walk.
 */
type Side = "front" | "side";
const CUT: Record<Side, string> = {
  front:
    "M85 106Q77 112 74.4 121Q70.4 132 70 142.6Q85 148.6 100 148.6Q115 148.6 130 142.6Q129.6 132 125.6 121Q123 112 115 106Z",
  side: "M87 106Q80 112 76.6 121.6Q73 132 72.4 142.6Q87 148.6 102 148.6Q117 148.6 130.4 142.6Q129.4 131 123.4 120.6Q120 112 113 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74.4, 125.6, 5],
    [143, 70, 130, 6],
  ]),
  side: drape([
    [108, 83, 117, 4],
    [121, 76.6, 123.4, 5],
    [143, 72.4, 130.4, 6],
  ]),
};
/** The four panels in sight: their left and right edges, above and below. */
const PANELS: Record<
  Side,
  readonly (readonly [
    left: number,
    right: number,
    leftFoot: number,
    rightFoot: number,
    down: number,
  ])[]
> = {
  front: [
    [69, 80.4, 62, 77, 0],
    [119.6, 131, 123, 138, 0],
    [79, 99.4, 76.4, 99.2, 2.6],
    [100.6, 121, 100.8, 123.6, 2.6],
  ],
  side: [
    [71.4, 81, 64, 77.6, 0],
    [121, 131.6, 124.6, 139, 0],
    [80, 100.4, 77, 100.2, 2.6],
    [101.6, 122, 101.8, 125, 2.6],
  ],
};
const panels = (k: Kit, side: Side) =>
  // The dark between them, so no leg shows through the gaps.
  flat("M71 142H130L134 160H67Z", PLATES.lacquer.deep) +
  PANELS[side]
    .map(([left, right, leftFoot, rightFoot, down], i) =>
      lacedPlates(k, `panel${i}`, PLATES, {
        on: drape([
          [142 + down, left, right, 1.6],
          [163 + down, leftFoot, rightFoot, 2],
        ]),
        from: 142 + down,
        to: 163 + down,
        rows: 3,
        laces: i < 2 ? [0] : [-0.44, 0.44],
      }),
    )
    .join("");
/** The cord round the waist, tied in front with its ends hanging. */
const waistCord = (dir: RedesignView, on: Drape) => {
  const tied = dir === "down" ? 0 : -0.5,
    { x, y } = on.spot(tied, 142.4);
  const ends = `M${x - 1} ${y}Q${x - 6} ${y + 5} ${x - 4.6} ${y + 11}M${x + 1} ${y}Q${x + 6} ${y + 5} ${x + 4.4} ${y + 10}`,
    loops = `M${x} ${y}Q${x - 9} ${y - 5} ${x - 9.4} ${y + 0.6}Q${x - 7} ${y + 4} ${x} ${y}Q${x + 9} ${y - 5} ${x + 9.4} ${y + 0.6}Q${x + 7} ${y + 4} ${x} ${y}`;
  return (
    twistedCord(on.along(142.4), 4.4, [CREAM.light, CREAM.deep, INK], 17) +
    (dir === "up"
      ? ""
      : line(ends + loops, INK, 4.6) + line(ends + loops, CREAM.base, 2.7))
  );
};
export const cuirass = (dir: RedesignView) => (k: Kit) => {
  const side: Side = dir === "left" ? "side" : "front",
    on = ROUND[side];
  return (
    panels(k, side) +
    lacedPlates(k, "chest", PLATES, {
      on,
      from: 112,
      to: 143,
      rows: 5,
      laces: [-0.78, -0.42, 0, 0.42, 0.78],
      cut: CUT[side],
    }) +
    k.cut(headShade(k, PLATES.lacquer, SHADE), CUT[side]) +
    waistCord(dir, on)
  );
};
/** A great flat bow (agemaki), hung on the back plate: here, on his shell. */
export const backKnot = (x: number, y: number) => {
  const loops = `M${x} ${y}Q${x - 6} ${y - 9} ${x - 14} ${y - 6}Q${x - 18} ${y} ${x - 14} ${y + 5}Q${x - 6} ${y + 6} ${x} ${y}Q${x + 6} ${y - 9} ${x + 14} ${y - 6}Q${x + 18} ${y} ${x + 14} ${y + 5}Q${x + 6} ${y + 6} ${x} ${y}`,
    ends = `M${x - 1.6} ${y}Q${x - 5} ${y + 9} ${x - 6} ${y + 16}M${x + 1.6} ${y}Q${x + 5} ${y + 9} ${x + 6} ${y + 16}`,
    tassels = `M${x - 6} ${y + 17}L${x - 7} ${y + 24}M${x + 6} ${y + 17}L${x + 7} ${y + 24}`;
  return (
    line(tassels, INK, 9) +
    line(tassels, VERMILION.base, 5.6) +
    line(tassels, VERMILION.deep, 1) +
    line(ends + loops, INK, 6.4) +
    line(ends + loops, VERMILION.base, 3.8) +
    line(ends + loops, VERMILION.light, 1, 0.7) +
    `<circle cx="${x}" cy="${y}" r="4.4" fill="${VERMILION.base}" stroke="${INK}" stroke-width="1.8"/>`
  );
};
