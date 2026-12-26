import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import type { Kit } from "../../types";
import { BROWN, INK, LEMON, LOTUS, SHADE, SKIRT, YEM } from "./cloth";
import { panelSeams, wovenSprigs } from "./weave";

/**
 * The buttoned five-panel gown (áo năm thân) of a Quan Họ singer. Its front
 * crosses to the wearer's right and is buttoned down that side; at the neck it
 * is folded open over the breast cloth. It hangs to the shins, slit at both
 * sides, over a long black skirt whose front dips like a tongue.
 */
interface Panel {
  shape: string;
  folds: readonly (readonly [readonly Pt[], number, number])[];
}
const span = (left: number, right: number) => [left, 122, right, 146] as const;

const FRONT: Panel = {
  shape:
    "M84 106Q77 112 74.4 121Q71 132 72.4 142Q71.4 154 70.6 165.6Q85 170 100 170Q115 170 129.4 165.6Q128.6 154 127.6 142Q129 132 125.6 121Q123 112 116 106Z",
  folds: [
    [
      [
        [80, 146],
        [79.6, 157],
        [79, 171],
      ],
      6,
      0.7,
    ],
    [
      [
        [90, 150],
        [89.4, 160],
        [89.6, 172],
      ],
      -4,
      0.5,
    ],
    [
      [
        [112, 150],
        [112.6, 160],
        [112.4, 172],
      ],
      5,
      0.6,
    ],
    [
      [
        [120, 132],
        [120.4, 150],
        [121.6, 171],
      ],
      7,
      0.75,
    ],
  ],
};
/** In profile the slit parts the front panel from the back one. */
const SIDE: readonly [front: Panel, back: Panel] = [
  {
    shape:
      "M88 106Q80.4 112 77 121.6Q74 132 74.6 142Q72 154 70.6 165.8Q84 169.8 96.6 168.4Q99.6 156 102 146L108 128L106 106Z",
    folds: [
      [
        [
          [83, 144],
          [81, 156],
          [79.6, 171],
        ],
        6,
        0.6,
      ],
    ],
  },
  {
    shape:
      "M100 106L98 128L102 146Q104 157 105.4 168.8Q118 170 130.4 165.6Q129.6 154 128 142Q128.4 131 122.6 120.6Q119 112 112 106Z",
    folds: [
      [
        [
          [116, 144],
          [117, 156],
          [118, 171],
        ],
        6,
        0.7,
      ],
    ],
  },
];
/** The cloth round the body, for what lies along it. */
export const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74.4, 125.6, 5],
    [142, 72.4, 127.6, 5.4],
    [166, 70.6, 129.4, 4.4],
  ]),
  side: drape([
    [108, 83, 116, 4],
    [121, 77, 122.6, 5],
    [142, 74.6, 128, 5.4],
    [166, 70.6, 130.4, 4.4],
  ]),
};

const foldsOf = (k: Kit, name: string, { folds }: Panel, cloth: Fabric) =>
  folds
    .map(([points, width, depth], i) =>
      fold(k, `${name}${i}`, points, width, cloth, { depth }),
    )
    .join("");
/** The gown whole, from in front or behind: one cloth with its sleeves. */
const whole = (k: Kit, sewnOn: string) =>
  bodice(
    k,
    FRONT.shape,
    clothFill(k, "gown", BROWN, span(72, 128)),
    foldsOf(k, "gown", FRONT, BROWN),
    { fabric: BROWN, ink: INK, sewnOn, shade: SHADE },
  );
/** One of its two panels in profile, `outline` where its edge is seen. */
const panel = (
  k: Kit,
  name: string,
  cut: Panel,
  [left, right]: readonly [number, number],
  worn: string,
  outline: string,
) =>
  k.form(
    cut.shape,
    clothFill(k, name, BROWN, span(left, right)),
    foldsOf(k, name, cut, BROWN) + worn + headShade(k, BROWN, SHADE),
    { outline },
  );
/** The edge of each gown below the slit, the inner ones past the outer. */
const layered = (d: string) =>
  line(d, LOTUS.deep, 9.4) +
  line(d, LOTUS.base, 8.4) +
  line(d, LEMON.deep, 5.8) +
  line(d, LEMON.base, 5);

/** Where the front crosses: from the far side of the neck to the armpit. */
const CROSSING: readonly Pt[] = [
  [118, 108],
  [115, 120],
  [103, 129],
  [87, 135],
  [73, 139],
];
/** The other edge of the opening, by the wearer's right shoulder. */
const NEAR_EDGE: readonly Pt[] = [
  [84, 108],
  [83.6, 118],
  [79.6, 126],
  [73, 131],
];
const shifted = (points: readonly Pt[], dx: number, dy: number) =>
  points.map(([x, y]): Pt => [x + dx, y + dy]);
/** Gold balls down the side that closes. */
const buttons = (places: readonly Pt[]) =>
  places
    .map(
      ([x, y]) =>
        dot(x + 0.5, y + 0.9, 1.9, 1.9, BROWN.deep, 0.8) +
        dot(x, y, 1.8, 1.8, "#f2c14e") +
        dot(x - 0.5, y - 0.6, 0.7, 0.7, "#ffffff", 0.95),
    )
    .join("");
/** The neck folded open: the breast cloth, and three edges one past another. */
const openNeck = (k: Kit) => {
  const edge = (points: readonly Pt[], dx: number, dy: number) =>
    smooth(shifted(points, dx, dy), false);
  const inside = `${smooth(NEAR_EDGE, false)}${smooth([...CROSSING].reverse(), false).replace("M", "L")}Z`;
  const lips = (dx: number, dy: number, cloth: Fabric) =>
    line(edge(CROSSING, dx, dy), cloth.deep, 4.6) +
    line(edge(CROSSING, dx, dy), cloth.base, 3.4) +
    line(edge(CROSSING, dx - 0.6, dy - 0.8), cloth.light, 0.9, 0.8);
  return (
    k.cut(
      flat(
        "M60 100H140V145H60Z",
        clothFill(k, "yem", YEM, [84, 112, 112, 124]),
      ) +
        fading(k, "yemshade", CROSSING, 9, YEM.deep, 0.7, true) +
        lips(-5.4, -4.4, LOTUS) +
        lips(-2.4, -2, LEMON),
      inside,
    ) +
    line(edge(NEAR_EDGE, 0, 0), BROWN.deep, 1.6) +
    line(edge(CROSSING, 0, 0), BROWN.deep, 1.9) +
    line(edge(CROSSING, 1, 1.6), BROWN.light, 1, 0.7)
  );
};

/** Where its panels meet, round the body from in front or behind. */
const SEAMS = [-0.42, 0.42] as const;
/** The black skirt under the gowns, to the feet. */
const skirt = (k: Kit, side: boolean) =>
  k.form(
    side
      ? "M75 146Q71 158 69 169.4Q78 175.6 88 174.6Q110 173.6 132 168.4Q131 156 127 146Z"
      : "M74 146Q69.6 158 68 168.6Q84 171.6 91 174Q100 177.4 109 174Q116 171.6 132 168.6Q130.4 158 126 146Z",
    clothFill(k, "skirt", SKIRT, [68, 156, 132, 166]),
    "",
  );

/** The edge of one inner gown at the neck, `by` further back than the first. */
const collarInProfile = ({ base, deep }: Fabric, by: number) => {
  const d = `M${93 + by} 104Q${91 + by} 121 ${74 + by} ${131 + by}`;
  return line(d, deep, 4.6) + line(d, base, 3.4);
};
const front = (k: Kit) => {
  const on = ROUND.front;
  return (
    skirt(k, false) +
    whole(
      k,
      wovenSprigs(on) +
        panelSeams(on, SEAMS) +
        layered("M72.4 142Q71.4 154 70.6 172M127.6 142Q128.6 154 129.4 172") +
        layered(smooth([[66, 165], ...on.along(165.6), [134, 165]], false)) +
        fading(k, "far", on.down(0.99, 138, 168), 12, BROWN.deep, 0.55, true) +
        openNeck(k) +
        buttons([
          [107.6, 127.6],
          [94.6, 134],
          [81, 138.4],
        ]),
    )
  );
};
const profile = (k: Kit) => {
  const [ahead, behind] = SIDE,
    on = ROUND.side;
  return (
    skirt(k, true) +
    panel(
      k,
      "back",
      behind,
      [98, 134],
      wovenSprigs(on, 0.08, 1) +
        panelSeams(on, [0.56]) +
        layered("M102 146Q104 157 105.4 172") +
        layered(smooth(on.along(165.6, 0.1, 1), false)),
      behind.shape
        .replace("M100 106L98 128L102 146", "M102 146")
        .replace(/Z$/, ""),
    ) +
    panel(
      k,
      "front",
      ahead,
      [72, 112],
      wovenSprigs(on, -1, 0) +
        panelSeams(on, [-0.5]) +
        layered("M102 146Q99.6 156 96.6 172") +
        layered(smooth(on.along(165.6, -1, 0), false)) +
        // The breast cloth and the three edges, turned toward the chest.
        flat(
          "M90 104Q82 111 78 121L76 128Q84 128 90 120L96 104Z",
          clothFill(k, "yem", YEM, [78, 112, 94, 122]),
        ) +
        collarInProfile(LOTUS, 0) +
        collarInProfile(LEMON, 3.2) +
        line("M99.4 104Q97 124 76 137.6", BROWN.deep, 2),
      ahead.shape.replace(/L108 128L106 106Z$/, ""),
    )
  );
};
/** The three collars standing at the nape, one inside another. */
const napeCollar = (k: Kit) =>
  k.form(
    "M85 111Q86 101 90 97H110Q114 101 115 111Q100 117 85 111Z",
    clothFill(k, "nape", BROWN, [84, 104, 116, 108]),
    layered("M88 97.4H112") + headShade(k, BROWN, [100, 122]),
  );
const back = (k: Kit) => {
  const on = ROUND.front;
  return (
    skirt(k, false) +
    napeCollar(k) +
    whole(
      k,
      wovenSprigs(on) +
        panelSeams(on, SEAMS) +
        layered("M72.4 142Q71.4 154 70.6 172M127.6 142Q128.6 154 129.4 172") +
        layered(smooth([[66, 165], ...on.along(165.6), [134, 165]], false)) +
        // Its two back panels are joined down the middle.
        seam(on.down(0, 112, 164), BROWN, 1.3),
    )
  );
};
export const gown: Record<RedesignView, (k: Kit) => string> = {
  down: front,
  left: profile,
  up: back,
};
