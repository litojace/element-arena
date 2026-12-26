import {
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { twistedCord } from "../../edging";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit, TailorView } from "../../types";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { waves } from "../patterns";
import { FOAM, INDIGO, INK, RED, SHADE, STRAW, STRIPE, WHITE } from "./cloth";

/**
 * The dress of a festival stall: a striped cotton kimono, its sleeves tied up
 * out of the way with a red cord that crosses on the back, and a shopkeeper's
 * long indigo apron with a fringe along its foot.
 */
const CUT: Record<Side, string> = {
  front:
    "M84 107Q77 111 74 119Q70.6 133 70.4 148L68.4 165Q100 174 131.6 165L129.6 148Q129.4 133 126 119Q123 111 116 107Z",
  side: "M87 107Q81 111 78.4 119Q74 134 73.4 148L71 165Q101 174 131.6 164.6L129 148Q129 133 122.6 119Q120 111 113.6 107Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 5],
    [119, 74, 126, 6],
    [134, 70.6, 129.4, 7],
    [148, 70.4, 129.6, 7],
    [165, 68.4, 131.6, 6],
  ]),
  side: drape([
    [108, 84, 116.6, 5],
    [119, 78.4, 122.6, 6],
    [134, 74, 128, 7],
    [148, 73.4, 129, 7],
    [165, 71, 131.6, 6],
  ]),
};
const STRIPES = [-0.86, -0.6, -0.36, -0.12, 0.12, 0.36, 0.6, 0.86];
const robe = kimono({
  cloth: STRAW,
  cut: CUT,
  on: ROUND,
  waist: 146,
  foot: 166,
  lining: RED.base,
  neck: WHITE,
  ink: INK,
  shade: SHADE,
  collar: { cloth: RED },
  obi: {
    cloth: INDIGO,
    ink: INK,
    from: 140,
    to: 146,
    woven: (on) => line(on.level(143), WHITE, 1.6),
  },
  dyed: (_, on) =>
    line(
      STRIPES.map((u) => smooth(on.down(u, 106, 170), false)).join(""),
      STRIPE,
      1.2,
      0.75,
    ),
});

/** How far round the apron goes, from the wearer's right to its left. */
const APRON: Record<"down" | "left", readonly [from: number, to: number]> = {
  down: [-0.74, 0.74],
  left: [-0.98, 0.42],
};
const TOP = 144,
  FOOT = 165.4;
const fringe = (on: Drape, from: number, to: number) => {
  const count = 15;
  return Array.from({ length: count }, (_, i) => {
    const { x, y } = on.spot(
      from + ((to - from) * (i + 0.5)) / count,
      FOOT - 0.4,
    );
    return `M${x.toFixed(1)} ${y.toFixed(1)}l${i % 2 ? 0.4 : -0.4} 3.4`;
  }).join("");
};
const apron = (k: Kit, dir: "down" | "left") => {
  const on = ROUND[dir === "left" ? "side" : "front"],
    [from, to] = APRON[dir];
  return (
    line(fringe(on, from, to), INK, 2.6) +
    line(fringe(on, from, to), WHITE, 1.2) +
    k.form(
      on.band(TOP, FOOT, from, to),
      clothFill(k, "apron", INDIGO, [74, 146, 126, 158]),
      waves(
        on,
        { from: 154.6, rows: 4, tall: 5.4, count: 9 },
        { ground: INDIGO.base, foam: FOAM },
      ) +
        fold(
          k,
          "apronfold",
          on.down(dir === "left" ? 0.1 : 0.5, 146, 168),
          5,
          INDIGO,
          { depth: 0.6 },
        ) +
        fading(
          k,
          "apronside",
          on.down(to, 142, 168),
          8,
          INDIGO.deep,
          0.55,
          true,
        ),
    )
  );
};
/** The apron's own cord: once round, and tied in front. */
const belt = (k: Kit, dir: RedesignView) => {
  const on = ROUND[dir === "left" ? "side" : "front"];
  const band = k.form(
    on.band(141.6, 146.4),
    clothFill(k, "belt", RED, [72, 142, 128, 146]),
    line(on.level(144), WHITE, 1.3) + headShade(k, RED, SHADE),
  );
  if (dir === "up") return band;
  const { x, y } = on.spot(dir === "left" ? -0.5 : 0, 144);
  return (
    band +
    group(
      line("M-1 1Q-5 6 -4.4 11M1 1Q5 5 5.4 10", INK, 5.4) +
        line("M-1 1Q-5 6 -4.4 10.4M1 1Q5 5 5.4 9.4", RED.base, 2.8) +
        path(
          "M-4 -3Q0 -4.4 4 -3Q4.8 0 4 3Q0 4.4 -4 3Q-4.8 0 -4 -3Z",
          RED.base,
          ` stroke="${INK}" stroke-width="1.6"`,
        ),
      `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
    )
  );
};
/** The cord that ties the sleeves up (tasuki): round both shoulders, crossed behind. */
const CORD = [RED.light, RED.base, INK] as const;
const crossed: readonly (readonly Pt[])[] = [
  [
    [78, 113],
    [100, 128],
    [126, 138],
  ],
  [
    [122, 113],
    [100, 128],
    [74, 138],
  ],
];
const tasuki = () =>
  crossed.map((run) => twistedCord(run, 3.4, CORD, 17)).join("") +
  group(
    twistedCord(
      [
        [0, 0],
        [-7, -4],
        [-9, 3],
        [-1, 1],
      ],
      2.8,
      CORD,
      8,
    ) +
      twistedCord(
        [
          [0, 0],
          [7, -4],
          [9, 3],
          [1, 1],
        ],
        2.8,
        CORD,
        8,
      ),
    "translate(100 128)",
  );
export const shopDress = (view: TailorView) => (k: Kit) => {
  const { dir } = view;
  return (
    robe(view)(k) +
    (dir === "up" ? "" : apron(k, dir)) +
    belt(k, dir) +
    (dir === "up" ? tasuki() : "")
  );
};
