import {
  flat,
  group,
  line,
  mirrored,
  stone,
  type Pt,
} from "../../../../champion-redesign/kit";
import { crystal, type Crystal } from "../../crystal";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { gloss, goldLine, tile } from "../../vestment/porcelain";
import { spark } from "../../vestment/stars";
import { AGATE, HOLLOW, TOPAZ, WARE } from "./ware";

/**
 * It always said that there was something in that boulder. The rock on its back
 * is a geode, a window broken in it; at Stage III it has come open, and the two
 * halves stand out behind like wings.
 */
/** Crystals that grow from one bed, the ones behind first. */
const cluster = (k: Kit, name: string, grown: readonly Crystal[]) =>
  grown.map((one, i) => crystal(k, `${name}${i}`, one, TOPAZ)).join("");

const ROCK: readonly Pt[] = [
  [50, 116],
  [70, 97],
  [101, 90],
  [131, 98],
  [150, 117],
  [156, 141],
  [147, 161],
  [124, 172],
  [98, 174],
  [72, 171],
  [53, 160],
  [44, 140],
];
const FACETS = {
  round: {
    glaze: "M44 146L62 160L98 168L136 160L156 144V176H44Z",
    lines:
      "M50 116L62 122M70 97L78 106M131 98L124 107M150 117L140 122M156 141L146 142M124 172L120 163M72 171L76 162M44 140L55 142",
    shine: "M55 118Q62 105 74 100",
  },
  left: {
    glaze: "M100 146L122 156L150 156L178 136V174H100Z",
    lines:
      "M127 84L134 106L122 126L108 132M134 106L156 110L170 107M156 110L162 132L176 134M162 132L148 156",
    shine: "M112 104Q118 94 128 90",
  },
};
const SIDE: readonly Pt[] = [
  [105, 101],
  [127, 83],
  [153, 87],
  [171, 106],
  [178, 133],
  [168, 158],
  [146, 170],
  [120, 167],
  [105, 147],
];
const rock = (k: Kit, cut: "round" | "left") =>
  tile(k, "rock", stone(cut === "left" ? SIDE : ROCK, 7), WARE, {
    span: cut === "left" ? [112, 86, 168, 168] : [58, 98, 146, 170],
    rim: 1.7,
    inner:
      flat(FACETS[cut].glaze, WARE.glaze, 0.4) +
      line(FACETS[cut].lines, WARE.shade, 3) +
      line(FACETS[cut].lines, "#b9967a", 1.2, 0.8) +
      gloss(FACETS[cut].shine, 3),
  });
const LARGE = [1, 1.08, 1.16] as const;
/** The window, broken by a knock: no two edges of it match. */
const HOLE: readonly Pt[] = [
  [-27, -8],
  [-16, -24],
  [2, -20],
  [17, -27],
  [30, -10],
  [25, 8],
  [31, 21],
  [8, 28],
  [-12, 23],
  [-31, 19],
];
const IN_IT: readonly Crystal[] = [
  { x: -8, y: 12, tall: 30, half: 6, turn: -24 },
  { x: 12, y: 12, tall: 32, half: 6.4, turn: 22 },
  { x: -15, y: 16, tall: 24, half: 5.6, turn: -56 },
  { x: 18, y: 16, tall: 24, half: 5.6, turn: 58 },
  { x: 2, y: 17, tall: 38, half: 8, turn: -3 },
  { x: -7, y: 21, tall: 18, half: 5, turn: -32 },
  { x: 11, y: 21, tall: 19, half: 5, turn: 28 },
];
const window = (k: Kit, stage: number) =>
  k.form(
    stone(HOLE, 3),
    k.radial(
      "hole",
      [0, 12, 32],
      [
        [0, TOPAZ.body],
        [0.6, TOPAZ.root],
        [1, HOLLOW],
      ],
    ),
    line(stone(HOLE, 3), WARE.glaze, 7) + goldLine(stone(HOLE, 3), 2),
  ) +
  group(cluster(k, "wc", IN_IT), `scale(${LARGE[stage - 1]})`) +
  spark(-15, -7, 4.4, "#ffffff");
const CLUSTER: readonly Crystal[] = [
  { x: 172, y: 118, tall: 17, half: 5, turn: 54 },
  { x: 175, y: 146, tall: 15, half: 4.6, turn: 112 },
  { x: 176, y: 132, tall: 23, half: 6, turn: 84 },
];

/**
 * Half of the great geode, sawn through: the straight cut to the middle, the
 * rings of the agate in it, and the crystals leaning out of its hollow.
 */
const cut = (share: number) => {
  const at = (x: number, y: number) =>
    `${+(-18 + (x + 18) * share).toFixed(1)} ${+(y * share).toFixed(1)}`;
  return `M${at(-18, -62)}Q${at(8, -72)} ${at(26, -50)}Q${at(48, -26)} ${at(44, 4)}Q${at(40, 42)} ${at(12, 60)}Q${at(-4, 68)} ${at(-18, 62)}Q${at(-24, 0)} ${at(-18, -62)}Z`;
};
const RINGS = [
  [0.88, WARE.glaze],
  [0.8, "#fff1dc"],
  [0.73, AGATE],
  [0.68, "#fff1dc"],
  [0.63, WARE.pool],
] as const;
const RIM: readonly Crystal[] = [
  { x: 24, y: -48, tall: 21, half: 5.4, turn: 28 },
  { x: 40, y: -20, tall: 27, half: 6.4, turn: 64 },
  { x: 41, y: 12, tall: 20, half: 5.4, turn: 92 },
];
/** Rooted along the wall of the hollow, up and in to the cut. */
const BED: readonly Crystal[] = [
  { x: 6, y: -26, tall: 22, half: 5.4, turn: -24 },
  { x: 14, y: -14, tall: 34, half: 7, turn: -42 },
  { x: 18, y: 2, tall: 30, half: 6.6, turn: -66 },
  { x: 15, y: 18, tall: 38, half: 8, turn: -50 },
  { x: 6, y: 30, tall: 32, half: 6.6, turn: -34 },
  { x: -4, y: 36, tall: 24, half: 5.6, turn: -10 },
];
const half = (k: Kit, name: string) =>
  group(
    cluster(k, `${name}r`, RIM) +
      tile(k, name, cut(1), WARE, {
        span: [-18, -60, 36, 60],
        rim: 1.7,
        inner:
          RINGS.map(([share, color]) => flat(cut(share), color)).join("") +
          flat(
            cut(0.57),
            k.radial(
              `${name}h`,
              [-8, 8, 40],
              [
                [0, TOPAZ.body],
                [0.6, TOPAZ.root],
                [1, HOLLOW],
              ],
            ),
          ),
      }) +
      cluster(k, `${name}c`, BED),
    "translate(156 72) rotate(12)",
  );
const halves = (k: Kit) => {
  const right = half(k, "gr");
  return right + mirrored(half(k, "gl"));
};
export const geode =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? (stage < 3
          ? ""
          : group(
              half(k, "gn"),
              "translate(150 -4) scale(.72 .96) translate(-156 0)",
            )) +
        CLUSTER.map((one, i) =>
          crystal(
            k,
            `cl${i}`,
            { ...one, tall: +(one.tall * LARGE[stage - 1]!).toFixed(1) },
            TOPAZ,
          ),
        ).join("") +
        rock(k, "left")
      : fromBehindToo(
          dir,
          (stage < 3 ? "" : halves(k)) +
            rock(k, "round") +
            group(window(k, stage), "translate(100 134)"),
        );
