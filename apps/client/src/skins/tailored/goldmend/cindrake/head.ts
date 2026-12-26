import {
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import {
  beads,
  gloss,
  goldLine,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { EMBER, INK, IVORY, tongue, WARE } from "./ware";

/**
 * Its crown is a bottle kiln of white ware: a gold band round the brow, a
 * belly with the fire door over the brow, a chimney with its fire in it. A
 * silk coif covers the nape, two ember lappets hang down it.
 */
const BAND = {
  round:
    "M58.6 80Q62 71 70 68.6Q100 61 130 68.6Q138 71 141.4 80L138.4 85Q134 77 127 75Q100 68 73 75Q66 77 61.6 85Z",
  left: "M58 81Q61 72.6 69 70.4Q97 63.4 126 71Q137 74 141.6 83L140 89Q132 79 122 76.6Q96 70 71 76.4Q64 78.6 60.4 85.4Z",
};
const BOTTLE = {
  round:
    "M68 70Q64.6 50 81 42.6Q91.4 38 92 29H108Q108.6 38 119 42.6Q135.4 50 132 70Q100 61 68 70Z",
  left: "M67 72Q63 51 79 43Q89 38 89.6 29H105.6Q106.2 38 116.6 42.6Q131 50 129 71.6Q97 63 67 72Z",
};
const POUR =
  "M60 20H140V46Q136 55 131.6 50Q128 46 124.6 49Q122 58 117.6 55Q114.6 47 110 45.6Q105 45 100 45.6Q95 45 90 45.6Q85.4 47 82.4 55Q78 58 75.4 49Q72 46 68.4 50Q64 55 60 46Z";
const DOOR = "M91 69.4V57Q91 47 100 47Q109 47 109 57V69.4Q100 66.6 91 69.4Z";
/** Low enough that its halo floats clear over the chimney. */
const SQUAT = "translate(0 70) scale(1 .84) translate(0 -70)";
const kilnCrown = (k: Kit, { dir, stage }: TailorView) => {
  const cut = dir === "left" ? "left" : "round",
    chimney = dir === "left" ? 97.6 : 100;
  return (
    group(
      group(
        tongue(k, "chimney"),
        `translate(${chimney - 0.6} 30) scale(${stage < 2 ? "1 .8" : "1 .34"})`,
      ) +
        tile(k, "bottle", BOTTLE[cut], WARE, {
          span: [70, 40, 130, 70],
          rim: 1.5,
          inner:
            group(
              flat(
                POUR,
                k.linear(
                  "mpour",
                  [0, 30, 0, 56],
                  [
                    [0, "#c23c18"],
                    [0.5, WARE.glaze],
                    [1, "#ff9a4e"],
                  ],
                ),
              ),
              dir === "left" ? "translate(-2.4 0)" : "",
            ) + gloss("M74.6 60Q74 53 79 49.6", 2.2),
        }) +
        (dir === "up"
          ? ""
          : group(
              flat(DOOR, "#5e160c") +
                group(tongue(k, "door"), "translate(99.6 69) scale(.72 .68)") +
                goldLine(DOOR, 2.4),
              dir === "left" ? "translate(12 7) scale(.64 .92)" : "",
            )) +
        goldwork(
          k,
          "lip",
          `M${chimney - 10.6} 27Q${chimney} 23.6 ${chimney + 10.6} 27L${chimney + 9.6} 33.4Q${chimney} 36 ${chimney - 9.6} 33.4Z`,
          [chimney - 10, 26, chimney + 10, 33],
        ),
      SQUAT,
    ) +
    goldwork(k, "band", BAND[cut], [62, 66, 136, 84]) +
    (dir === "up"
      ? ""
      : dir === "left"
        ? stone(k, "gem", WARE, [73, 74], 3.8) +
          beads([
            [88, 70.6],
            [104, 70],
            [119, 72],
          ])
        : stone(k, "gem", WARE, [100, 71.4], 4.6) +
          beads([
            [74, 72],
            [86, 69.6],
            [114, 69.6],
            [126, 72],
          ]))
  );
};

/** The coif over the nape, drawn close to the head: in profile it ends clear
 * of the flame on its tail. */
const COIF = {
  left: "M104 72Q128 70 141 82Q148 93 146.4 105Q145 113 142 119.6Q135 124.6 127 122.6Q118 126 110 122.6Q116 108 111 95Q108 82 104 72Z",
  up: "M59 80Q100 66 141 80Q149 93 148.4 108Q148.6 119 151 125Q140 131 128 128Q114 133 100 133Q86 133 72 128Q60 131 49 125Q51.4 119 51.6 108Q51 93 59 80Z",
};
const COIF_HEM = {
  left: "M142 119.6Q135 124.6 127 122.6Q118 126 110 122.6",
  up: "M151 125Q140 131 128 128Q114 133 100 133Q86 133 72 128Q60 131 49 125",
};
const coif = (k: Kit, dir: "left" | "up") => {
  const runs: readonly (readonly Pt[])[] =
    dir === "left"
      ? [
          [
            [118, 76],
            [126, 100],
            [125, 126],
          ],
        ]
      : [
          [
            [68, 80],
            [61, 104],
            [61, 128],
          ],
          [
            [132, 80],
            [139, 104],
            [139, 128],
          ],
        ];
  return k.form(
    COIF[dir],
    clothFill(k, "coif", IVORY, [54, 78, 146, 118]),
    runs
      .map((run, i) => fold(k, `c${i}`, run, 9, IVORY, { depth: 0.6 }))
      .join("") + hem(COIF_HEM[dir], IVORY, WARE.glaze, WARE.light, 2.8),
  );
};
/** A lappet of ember silk, a small fire worked at its end, a gold fringe. */
const lappet = (k: Kit, name: string, d: string, end: Pt) =>
  k.form(
    d,
    clothFill(k, name, EMBER, [end[0] - 9, 90, end[0] + 9, 96]),
    goldLine(d, 2.2) +
      group(tongue(k, `${name}t`), `translate(${end[0]} ${end[1]}) scale(.5)`),
  );
const BACK_LAPPET =
  "M106 78Q113 76 121 78.6Q126 100 124 124L107.6 126.4Q109 100 106 78Z";
const lappets = (k: Kit, dir: "left" | "up") =>
  dir === "left"
    ? lappet(
        k,
        "lp",
        "M122 78Q129 78 135 82Q142.6 100 138.6 118L125.6 119.6Q128.6 100 122 78Z",
        [131.4, 114.4],
      )
    : lappet(k, "lr", BACK_LAPPET, [115.6, 120]) +
      mirrored(lappet(k, "ll", BACK_LAPPET, [115.6, 120]));

/** Its halo, from Stage II, over the chimney; small fires stand on it at III. */
const HALO: Record<2 | 3, Halo> = {
  2: { x: 100, y: 18, rx: 22, ry: 4.4, light: WARE.light, ink: INK },
  3: { x: 100, y: 19, rx: 30, ry: 4.4, light: WARE.light, ink: INK },
};
const glory = (k: Kit, { dir, stage }: TailorView) => {
  if (stage < 2) return "";
  const h = HALO[stage as 2 | 3];
  return group(
    (stage < 3
      ? ""
      : [-0.84, -0.44, 0, 0.44, 0.84]
          .map((t, i) => {
            const [x, y] = onHalo(h, t, false);
            return group(
              tongue(k, `hf${i}`),
              `translate(${x} ${y + 1}) rotate(${t * 26}) scale(.42 ${0.24 - Math.abs(t) * 0.03})`,
            );
          })
          .join("")) +
      halo(h, 3.6) +
      beads(
        [-0.7, 0, 0.7].map((t) => onHalo(h, t)),
        2,
      ),
    dir === "left" ? "translate(-2.4 0)" : "",
  );
};

export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view;
  return {
    head: {
      over: (k) =>
        (dir === "down" ? "" : coif(k, dir) + lappets(k, dir)) +
        (dir === "up" ? "" : browShade(dir === "left")) +
        kilnCrown(k, view),
    },
    flame: {
      keep: "",
      ...(stage > 1 && { over: (k) => glory(k, view) }),
    },
  };
};
const browShade = (side: boolean) =>
  line(
    side
      ? "M61 87Q66 80 74 78.6Q98 73 122 79"
      : "M62 88Q66 80 74 78Q100 71 126 78Q134 80 138 88",
    "#b0805c",
    4,
    0.4,
  );
