import { dot, group, line, mirrored } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, rivets, rune, steelFill } from "../../armor/steel";
import { backCloth, type BackCloth } from "../../back-cloth";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit, Piece, TailorView } from "../../types";
import { ASHCLOTH, BASALT, column, INK } from "./basalt";

/** A breastplate split off a cliff, the fire showing where it cracked. */
const CLIFF: BreastCut = {
  front:
    "M78 112L88 116L100 118L112 116L122 112L129 122L131 135L126 149L113 153L100 157L87 153L74 149L69 135L71 122Z",
  side: "M80 113L96 118L113 113L115 124L113 135L116 152L103 155L88 153L73 146L69 136L72 124Z",
  sideBack:
    "M109 112L120 114L127 126L130 138L128 149L111 151.4Q107 132 109 112Z",
};
const FACETS =
  "M88 116L84 130L92 142L87 153M112 116L117 128L109 140L113 153M84 130L71 134M117 128L130 133";
/** The heart of the fire: a crack in the shape of a flame. */
const HEART = "M1 -13L6 -5L12 -7L9 3L4 12L-2 14L-8 8L-11 -1L-6 -3L-5 -9L-1 -6Z";
const heart = (k: Kit, at: string) =>
  group(
    dot(0, 1, 14, 16, INK, 0.7) +
      opening(k, "heart", BASALT, HEART, [0, 3, 14]),
    at,
  );
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: BASALT, quilt: ASHCLOTH }, view, {
      breast: CLIFF,
      emblem: (k, side) =>
        side
          ? heart(k, "translate(82 131) scale(.58 .8)")
          : line(FACETS, BASALT.deep, 2.4) +
            line(FACETS, BASALT.edge, 0.8, 0.5) +
            heart(k, "translate(100 131) scale(.86)"),
      back: () =>
        rune(
          BASALT,
          "M101 121Q95 127 98 132Q104 138 99 147M98 132Q91 134 89 140M101 138Q107 140 108 145",
          1.8,
        ),
    }) + (view.dir === "up" && view.stage > 1 ? cape(k, "up") : "");

/** A slab of the cliff behind, over the root of its tail, cracked with fire. */
export const REAR_PLATE = flapOverTail({
  top: 148,
  foot: 164,
  wide: [16.6, 20],
  cut: "point",
  fill: (k) => steelFill(k, "rear", BASALT, [82, 148, 118, 168]),
  worn: (_, on, edge) =>
    line(edge, BASALT.deep, 5.4, 0.7) +
    line(edge, BASALT.edge, 2.4, 0.7) +
    line(on.level(153.6), BASALT.deep, 2.4) +
    rune(
      BASALT,
      "M101 156L97.6 160.4L101.4 163L99 168M97.6 160.4L92.4 162",
      1.3,
    ),
  hungBy: () =>
    rivets(
      BASALT,
      [
        [87.4, 151.6],
        [112.6, 151.6],
      ],
      1.5,
    ),
});
/** From Stage II, columns of basalt on its shoulders, like steps of a cliff. */
const steps = (k: Kit, name: string, stage: number) =>
  (stage < 3 ? "" : column(k, `${name}d`, [150, 101], 6.8, 28)) +
  column(k, `${name}c`, [139, 106], 8, 30) +
  column(k, `${name}b`, [122, 112], 7.6, 22) +
  column(k, `${name}a`, [132, 119], 8.4, 22) +
  (stage < 3 ? "" : column(k, `${name}e`, [147.6, 120], 7, 19));
export const pauldrons =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    stage < 2
      ? ""
      : dir === "left"
        ? group(
            steps(k, "pn", 2),
            "translate(108 131.4) scale(.86 .9) translate(-130 -123)",
          )
        : steps(k, "pr", stage) + mirrored(steps(k, "pl", stage));

/** From Stage II, a cape gray with ash, its hem still burning. */
const HEM = {
  up: "M137 160L131 156L127 168L119 161L113 173L106 164L99 174L92 164L85 171L80 160L72 167L70 156L63 160",
  left: "M156 158L148 155L147 168L138 161L132 172L125 163L116 171L110 165",
};
const CAPE: BackCloth = {
  cloth: ASHCLOTH,
  cut: {
    up: "M78 116Q100 126 122 116Q131 138 137 160L131 156L127 168L119 161L113 173L106 164L99 174L92 164L85 171L80 160L72 167L70 156L63 160Q69 138 78 116Z",
    left: "M100 114Q120 112 128 121Q143 138 156 158L148 155L147 168L138 161L132 172L125 163L116 171L110 165Q101 142 100 114Z",
  },
  worked: (dir) =>
    line(HEM[dir], INK, 9, 0.6) +
    line(HEM[dir], BASALT.rune, 4.4, 0.95) +
    line(HEM[dir], BASALT.hot, 1.5),
};
export const cape = (k: Kit, dir: "up" | "left") =>
  backCloth(k, "cape", dir, CAPE);
