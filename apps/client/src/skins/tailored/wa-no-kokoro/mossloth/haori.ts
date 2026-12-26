import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { collarBand } from "../../collar-band";
import { crossedFront } from "../../crossed-front";
import { drape, type Drape } from "../../drape";
import { twistedCord } from "../../edging";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, hem, seam } from "../../folds";
import { hakama, type Hakama } from "../../hakama";
import type { Kit, TailorView } from "../../types";
import { hempLeaves } from "../patterns";
import { CREAM, INK, MOSS, NIGHT, RUSSET, SHADE } from "./cloth";

/**
 * A tea master's dress: a cream kimono crossed left over right, a hakama
 * woven in hemp leaves, and over them a haori that is never closed, only held
 * together by a cord.
 */
type Side = "front" | "side";
const KIMONO: Record<Side, string> = {
  front:
    "M85 106Q78 112 75 121Q71 132 70.4 148H129.6Q129 132 125 121Q122 112 115 106Z",
  side: "M87 106Q81 112 77.4 121.6Q74 132 73.4 148H129.6Q128.6 131 122.6 120.6Q119 112 113 106Z",
};
const HAKAMA: Record<Side, string> = {
  front:
    "M71 141Q100 149 129 141Q132 154 135.6 167Q118 173.6 100 173.6Q82 173.6 64.4 167Q68 154 71 141Z",
  side: "M73.6 141Q100 149 129.6 141Q133 154 136.4 167Q118 173.4 101 173.4Q83 173.4 66 167Q70 154 73.6 141Z",
};
const HAORI: Record<Side, string> = {
  front:
    "M85 105Q77 111 73.6 121Q69.6 133 68 146L66 158Q83 163.4 100 163.4Q117 163.4 134 158L132 146Q130.4 133 126.4 121Q123 111 115 105Z",
  side: "M87 105Q80 111 76 121.6Q72.6 133 71 146L69 158Q85 163.4 102 163.4Q119 163.4 135 158L132 146Q130.6 131 124 120.6Q120 111 113 105Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 81, 119, 4],
    [121, 74.4, 125.6, 5],
    [146, 69.6, 130.4, 5.4],
    [169, 64.4, 135.6, 5],
  ]),
  side: drape([
    [108, 84, 116, 4],
    [121, 77, 123.4, 5],
    [146, 72.6, 130.4, 5.4],
    [169, 66, 136.4, 5],
  ]),
};
const WIDE_TROUSERS: Hakama = {
  cloth: NIGHT,
  ink: INK,
  cut: HAKAMA,
  on: ROUND,
  from: 143,
  to: 168,
  under: CREAM.base,
  worked: (on) =>
    line(
      hempLeaves(on, { from: 146, to: 170, side: 6, count: 10 }),
      NIGHT.light,
      0.8,
      0.6,
    ),
};
/** How far round each front of the haori reaches, at the neck and the hem. */
const OPEN = {
  down: [
    [-0.4, -0.44],
    [0.4, 0.44],
  ],
  left: [
    [-0.9, -0.93],
    [-0.16, -0.24],
  ],
} as const;
const HEM = 158;
const edge = (on: Drape, [top, foot]: readonly [number, number]) =>
  [0, 0.35, 0.7, 1].map((t): Pt => {
    const { x, y } = on.spot(top + (foot - top) * t, 107 + (HEM + 2 - 107) * t);
    return [x, y];
  });
/** All but what lies between its two edges. */
const besides = (left: readonly Pt[], right: readonly Pt[]) =>
  `${smooth(left, false)}V190H20V90Z${smooth(right, false)}V190H180V90Z`;
/** The cord that holds it: two strands, tied in a knot with short tassels. */
const cord = (left: Pt, right: Pt) => {
  const mid: Pt = [(left[0] + right[0]) / 2, Math.max(left[1], right[1]) + 3.4],
    [x, y] = mid;
  return (
    twistedCord([left, mid, right], 2.6, ["#fffdf4", "#c9b98e", INK], 9) +
    line(
      `M${x - 1.4} ${y}L${x - 3} ${y + 8}M${x + 1.4} ${y}L${x + 3} ${y + 8}`,
      INK,
      4,
    ) +
    line(
      `M${x - 1.4} ${y}L${x - 3} ${y + 8}M${x + 1.4} ${y}L${x + 3} ${y + 8}`,
      "#fffdf4",
      2.2,
    ) +
    path(
      `M${x - 2.8} ${y - 2.4}H${x + 2.8}V${y + 2.4}H${x - 2.8}Z`,
      "#fffdf4",
      ' stroke-width="1.4"',
    )
  );
};
const haori = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    on = ROUND[side];
  const coat = k.form(
    HAORI[side],
    clothFill(k, "haori", MOSS, [70, 118, 130, 146]),
    fold(k, "h0", on.down(0.74, 122, 162), 6, MOSS, { depth: 0.6 }) +
      (dir === "left"
        ? fold(k, "h1", on.down(0.3, 130, 162), 5, MOSS, { depth: 0.5 })
        : fold(k, "h1", on.down(-0.74, 122, 162), -5, MOSS, { depth: 0.5 })) +
      (dir === "up" ? seam(on.down(0, 108, 162), MOSS, 1.1) : "") +
      hem(on.level(HEM - 0.6), MOSS, MOSS.base, MOSS.light, 1.6) +
      fading(k, "haorifar", on.down(1, 108, 162), 12, MOSS.deep, 0.6, true) +
      headShade(k, MOSS, SHADE),
  );
  if (dir === "up") return coat;
  const [left, right] = OPEN[dir].map((way) => edge(on, way));
  const band = (name: string, run: readonly Pt[]) =>
    collarBand(k, name, run, {
      cloth: MOSS,
      on: MOSS,
      wide: 5.6,
      worked: (lineAt) => line(lineAt(-0.12), MOSS.light, 0.9, 0.7),
    });
  const tie = (u: readonly [number, number]): Pt => {
    const { x, y } = on.spot(u[0], 130);
    return [x, y];
  };
  return (
    k.cut(coat, besides(left, right)) +
    band("haoriL", left) +
    band("haoriR", right) +
    cord(tie(OPEN[dir][0]), tie(OPEN[dir][1]))
  );
};
/** The silk square, folded to a point and tucked in at his waist. */
const silkSquare = (k: Kit, [x, y]: Pt) =>
  k.form(
    `M${x - 5} ${y}Q${x} ${y + 1.6} ${x + 5} ${y}L${x + 1.4} ${y + 13}Z`,
    clothFill(k, "square", RUSSET, [x - 5, y, x + 5, y + 6]),
    line(`M${x - 1} ${y}L${x + 1} ${y + 12}`, RUSSET.deep, 1, 0.7),
  );
export const teaDress =
  ({ dir, facing }: TailorView) =>
  (k: Kit) => {
    const side: Side = dir === "left" ? "side" : "front";
    const inner =
      facing === "up"
        ? ""
        : k.form(
            KIMONO[side],
            clothFill(k, "kimono", CREAM, [74, 120, 126, 140]),
            crossedFront(k, facing, {
              neck: "#fffdf4",
              shade: INK,
              band: {
                cloth: CREAM,
                on: CREAM,
                worked: (lineAt) => line(lineAt(0.36), RUSSET.base, 1.1),
              },
            }) + headShade(k, CREAM, SHADE),
            { outline: "" },
          );
    return (
      inner +
      hakama(k, dir, WIDE_TROUSERS) +
      (dir === "up"
        ? ""
        : silkSquare(k, dir === "left" ? [93, 148] : [110, 148])) +
      flat(ROUND[side].band(HEM - 4, HEM + 6), NIGHT.deep, 0.4) +
      haori(k, dir)
    );
  };
