import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { twistedCord } from "../../edging";
import { hem } from "../../folds";
import { lacedPlates } from "../../wa-no-kokoro/laced-plates";
import type { Kit } from "../../types";
import { LONG, middleJacket, sideOf, type Side } from "../middle-jacket";
import { CLAY, INK, RED, ROBE, STUD, VERDIGRIS } from "./cloth";

/**
 * A soldier of the clay army: small square plates in rows over a knee-long
 * padded robe, a scarf at the neck, and patches of the paint they once wore.
 */
const CUT: Record<Side, string> = {
  front:
    "M84 107Q77 112 74 121Q70.6 132 70 145Q78 150 86 151.4L88 158.4Q100 161.4 112 158.4L114 151.4Q122 150 130 145Q129.4 132 126 121Q123 112 116 107Z",
  side: "M87 107Q80 112 76.6 121.6Q73 132 72.6 145Q79 149.6 85 151L86.4 158Q96 161 107 159L109 152.4Q120 151 130 146Q129 131 123 120.6Q120 112 113 107Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74, 126, 5],
    [158, 69.4, 130.6, 6],
  ]),
  side: drape([
    [108, 83, 117, 4],
    [121, 76.6, 123.4, 5],
    [158, 72, 131, 6],
  ]),
};
const ACROSS = [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8],
  FROM = 110,
  TO = 154,
  ROWS = 6;
/** The plates' own edges, and a stud on each. */
const plates = (on: Drape) => {
  const tall = (TO - FROM) / ROWS;
  let edges = "",
    studs = "";
  for (let row = 0; row < ROWS; row++) {
    const top = FROM + row * tall;
    for (const u of ACROSS) {
      const a = on.spot(u, top + 0.6),
        b = on.spot(u, top + tall - 1);
      edges += `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
    studs += [-0.64, -0.32, 0, 0.32, 0.64]
      .map((u) => sewn(dot(0, 0, 1.2, 1.2, STUD), on.spot(u, top + tall / 2)))
      .join("");
  }
  return line(edges, CLAY.deep, 1.3, 0.85) + studs;
};
/** Paint that has not flaked off: where it is, how wide, which color. */
const PAINT: readonly (readonly [
  u: number,
  v: number,
  size: number,
  color: string,
])[] = [
  [-0.6, 122, 1, RED.base],
  [0.5, 139, 1.1, VERDIGRIS],
  [-0.36, 146, 0.8, VERDIGRIS],
  [0.7, 121, 0.8, RED.base],
];
const paint = (on: Drape) =>
  PAINT.map(([u, v, size, color]) =>
    sewn(
      flat(
        "M-6 -2.4L-2 -4L3 -3L6.4 -0.6L4 2.4L5 4.6L0 3.4L-4 4.4L-7 1.6Z",
        color,
        0.62,
      ),
      on.spot(u, v),
      size,
    ),
  ).join("");
const robe = middleJacket({
  cloth: ROBE,
  collar: RED,
  under: ROBE,
  ink: INK,
  cut: LONG,
  foot: 166,
  cord: RED.base,
  buttonsAt: [],
  worn: (_, on) => hem(on.level(166), ROBE, RED.base, RED.light, 3),
});
/** The scarf that kept the collar from chafing. */
const scarf = (k: Kit, dir: RedesignView) => {
  const [l, r, m] = dir === "left" ? [80, 118, 97] : [79, 121, 100];
  return k.form(
    `M${l} 108Q${m} 118 ${r} 108L${r + 1} 114Q${m} 127 ${l - 1} 114Z`,
    RED.base,
    line(
      `M${l + 4} 113Q${m} 122 ${r - 4} 113M${m - 6} 121Q${m} 118 ${m + 8} 114`,
      RED.deep,
      1.3,
      0.8,
    ) + line(`M${l + 3} 111Q${m} 119 ${r - 8} 112`, RED.light, 1.1, 0.7),
  );
};
export const armor = (dir: RedesignView) => (k: Kit) => {
  const side = sideOf(dir),
    on = ROUND[side],
    cord = on.along(143, -1, 1);
  return (
    robe(k, dir) +
    lacedPlates(
      k,
      "plates",
      { lacquer: CLAY, lace: RED, gilt: CLAY.light, ink: CLAY.deep },
      { on, from: FROM, to: TO, rows: ROWS, laces: [], cut: CUT[side] },
    ) +
    k.cut(paint(on) + plates(on), CUT[side]) +
    twistedCord(cord, 4, [RED.light, RED.deep, INK], 17) +
    scarf(k, dir)
  );
};
