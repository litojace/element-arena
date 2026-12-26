import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { beads, gloss, goldLine } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { bothWays, lotus } from "./lotus";
import { INK, PAD, WARE } from "./ware";

/**
 * A lily pad for a hat, still wet, with the frog that was on it. It was there
 * first, so it stays.
 */
const PADS = {
  down: "M42 68Q44 49 72 43Q100 38 128 43Q156 49 158 68Q157 78 146 76Q137 70 128 72Q114 66 100 69Q86 66 72 72Q63 70 54 76Q43 78 42 68Z",
  left: "M44 68Q47 48 78 43Q110 39 136 55Q159 71 160 93Q157 102 147 97Q142 86 131 83Q120 73 106 74Q92 69 79 74Q68 71 56 77Q45 78 44 68Z",
  up: "M40 76Q40 50 70 43Q100 38 130 43Q160 50 160 76Q160 95 149 99Q138 92 127 97Q114 91 100 96Q86 91 73 97Q62 92 51 99Q40 95 40 76Z",
};
/** The top of it, inside its turned-up edge. */
const TOP = {
  down: "M51 62Q56 51 78 48Q100 45 122 48Q144 51 149 62Q126 58 100 58Q74 58 51 62Z",
  left: "M53 62Q60 51 82 48Q110 45 132 59Q147 70 151 84Q132 68 104 63Q78 58 53 62Z",
  up: "M49 78Q50 55 74 49Q100 45 126 49Q150 55 151 78Q126 84 100 84Q74 84 49 78Z",
};
const VEINS = {
  down: "M100 48L58 64M100 48L78 66M100 48L100 65M100 48L122 66M100 48L142 64",
  left: "M100 47L52 66M100 47L80 68M100 47L108 68M100 47L134 78M100 47L153 88",
  up: "M100 48L48 82M100 48L66 91M100 48L88 91M100 48L112 91M100 48L134 91M100 48L152 82",
};
const DROPS = {
  down: [
    [74, 57, 3],
    [86, 63, 2],
  ],
  left: [
    [76, 58, 3],
    [142, 80, 2.6],
  ],
  up: [
    [70, 68, 3.2],
    [118, 76, 2.4],
    [92, 82, 2],
  ],
} as const;
const drops = (dir: TailorView["dir"]) =>
  DROPS[dir]
    .map(
      ([x, y, r]) =>
        dot(x, y, r + 0.9, r + 0.7, PAD.deep) +
        dot(x, y, r, r * 0.84, "#dff8ff") +
        dot(x - r * 0.3, y - r * 0.3, r * 0.34, r * 0.3, "#ffffff"),
    )
    .join("");
/** The frog, in porcelain, its feet at (0, 0), looking to the viewer's left. */
const FROG =
  "M-12 0Q-15 -8 -9 -12Q-9 -19 -3 -18Q0 -17 1 -14Q3 -17 7 -16Q11 -14 10 -9Q15 -4 13 0Z";
const frog = (k: Kit, back: boolean) =>
  k.form(
    FROG,
    k.linear(
      "frog",
      [-8, -18, 8, 0],
      [
        [0, "#e2ffd2"],
        [0.5, "#9ddb83"],
        [1, "#4f9e5b"],
      ],
    ),
    (back ? "" : flat("M-12 0Q-13 -6 -6 -6Q2 -6 3 0Z", "#fffbe6")) +
      line("M9 0Q4 -7 10 -7", "#3f8a4e", 1.6),
  ) +
  (back
    ? line("M-3 -12Q0 -10 3 -12", "#3f8a4e", 1.4)
    : dot(-4.6, -14, 3, 3.2, "#ffffff") +
      dot(-5, -13.8, 1.9, 2.2, INK) +
      dot(-5.6, -14.6, 0.7, 0.7, "#ffffff") +
      dot(5.6, -12.4, 2.6, 2.9, "#ffffff") +
      dot(5.2, -12.2, 1.7, 2, INK) +
      dot(4.6, -13, 0.6, 0.6, "#ffffff") +
      line("M-9 -7.4Q-3 -4.4 4 -7.4", INK, 1.5) +
      dot(-9.4, -8.6, 1.6, 1.1, "#ffa9a0", 0.9) +
      // A crown would be too much. One gold bead is enough.
      beads([[0.6, -18.6]], 1.7));
/** From Stage II a lotus of its own, by the frog. */
const bloom = (k: Kit) =>
  lotus(k, "hat", [
    ...bothWays({ turn: 66, long: 17, half: 5 }),
    ...bothWays({ turn: 38, long: 20, half: 6 }),
    { turn: 0, long: 23, half: 7 },
    ...bothWays({ turn: 24, long: 15, half: 5.4, inner: true }),
  ]);
const HALO: Halo = {
  x: 100,
  y: 11.4,
  rx: 20,
  ry: 3.8,
  light: WARE.light,
  ink: INK,
};
const glory = (k: Kit, stage: number) =>
  halo(HALO, 2.6) +
  (stage < 3 ? [0] : [-0.8, 0, 0.8])
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO, t), 1.9))
    .join("");
const pad = (k: Kit, dir: TailorView["dir"]) =>
  k.form(
    PADS[dir],
    k.linear(
      "under",
      [50, 60, 150, 92],
      [
        [0, "#a9e0a0"],
        [0.5, WARE.glaze],
        [1, WARE.pool],
      ],
    ),
    line(PADS[dir], WARE.light, 4, 0.35) + goldLine(PADS[dir], 1.6),
  ) +
  flat(
    TOP[dir],
    k.linear(
      "pad",
      [60, 44, 140, 80],
      [
        [0, PAD.lit],
        [0.55, PAD.base],
        [1, PAD.deep],
      ],
    ),
  ) +
  k.cut(line(VEINS[dir], PAD.deep, 1.7, 0.7), TOP[dir]) +
  line(TOP[dir], PAD.deep, 1.5, 0.8) +
  gloss(
    dir === "up" ? "M56 70Q58 58 74 53" : "M60 57Q68 52 80 50.6",
    2.4,
    0.8,
  ) +
  drops(dir);
const PLACE = {
  down: { frog: "translate(126 53)", bloom: "translate(82 53) rotate(-10)" },
  left: {
    frog: "translate(122 56) rotate(8)",
    bloom: "translate(94 53) rotate(-6)",
  },
  // The one drawing turned round: the frog is on its own left.
  up: { frog: "translate(74 58)", bloom: "translate(116 56) rotate(10)" },
} as const;
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => ({
  head: {
    over: (k) =>
      pad(k, dir) +
      (stage < 2 ? "" : group(bloom(k), PLACE[dir].bloom)) +
      group(frog(k, dir === "up"), PLACE[dir].frog),
  },
  flame: {
    keep: "",
    ...(stage > 1 && { over: (k) => glory(k, stage) }),
  },
});
