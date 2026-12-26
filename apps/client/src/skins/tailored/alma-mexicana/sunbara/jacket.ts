import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, hem, seam, stitches } from "../../folds";
import type { Kit } from "../../types";
import { APRON, GOLD, INK, PINK, RED, SHADE, TEAL, WHITE } from "./cloth";

/**
 * A baker's white jacket, buttoned double down the front, and over it a long
 * apron tied at the waist, wheat ears stitched along its hem.
 */
type Side = "front" | "side";
export const CUT: Record<Side, string> = {
  front:
    "M72 111L128 111Q140 122 146.6 138Q151 153 152.6 165Q126 171 100 171Q74 171 47.4 165Q49 153 53.4 138Q60 122 72 111Z",
  side: "M84 111H121Q140 122 149 136Q154 151 156 165Q133 171 110 171Q86 171 61.8 165Q62.4 153 64.6 142Q71 123 84 111Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [165, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [165, 61.8, 156, 6],
  ]),
};
/** How far round the apron reaches on each side, and where it is tied. */
const APRON_ROUND: Record<Side, readonly [number, number]> = {
    front: [-0.66, 0.66],
    side: [-1, 0.16],
  },
  WAIST = 146;
/** An ear of wheat, lying along the hem. */
const wheat =
  line("M-9 1Q0 -1.6 9 0", "#8a5a1c", 1.1) +
  [-6, -2.4, 1.2, 4.8]
    .map(
      (x) =>
        `<path d="M${x} -.4q2.4 -4 4.6 -3.4q-.4 3.2 -4.6 3.4Zm0 .8q3.4 3.4 5.2 2.2q-1.4 -2.6 -5.2 -2.2Z" fill="${GOLD}" stroke="#8a5a1c" stroke-width=".6"/>`,
    )
    .join("");
const apron = (k: Kit, on: Drape, view: Side) => {
  const [from, to] = APRON_ROUND[view],
    round = to - from;
  const d = on.band(WAIST, 163.4, from, to),
    edge = [from, to]
      .filter((u) => u > -1)
      .map((u) => smooth(on.down(u, WAIST, 163.4), false))
      .join("");
  const ties = on.level(WAIST);
  return (
    line(edge, WHITE.deep, 4.6, 0.6) +
    flat(d, clothFill(k, "apron", APRON, [58, 146, 146, 158])) +
    [0.24, 0.52, 0.78]
      .map((t, i) =>
        fold(k, `ap${i}`, on.down(from + round * t, WAIST + 2, 166), 6, APRON, {
          depth: 0.5,
          crease: 1,
        }),
      )
      .join("") +
    [0.17, 0.5, 0.83]
      .map((t) => sewn(wheat, on.spot(from + round * t, 157), 0.96))
      .join("") +
    line(on.level(161.6, from, to), PINK, 2.6) +
    line(on.level(161.6, from, to), "#ffd3e0", 0.8) +
    line(edge + on.level(163.4, from, to), APRON.deep, 1.5) +
    // Its strings, all the way round.
    line(ties, WHITE.deep, 5, 0.6) +
    line(ties, APRON.deep, 4) +
    line(ties, APRON.base, 2.6) +
    stitches(ties, PINK, 0.9)
  );
};
/** Cloth-covered buttons in two rows. */
const button =
  dot(0.4, 0.7, 2.3, 2.3, WHITE.deep, 0.8) +
  dot(0, 0, 2.1, 2.1, INK) +
  dot(-0.1, -0.1, 1.5, 1.5, TEAL) +
  dot(-0.6, -0.6, 0.5, 0.5, "#fff");
const closing = (on: Drape, view: Side) => {
  const [a, b, edge] =
    view === "front" ? [-0.16, 0.16, 0.3] : [-0.72, -0.44, -0.3];
  return (
    seam(on.down(edge, 112, WAIST), WHITE, 1.3) +
    [129, 136, 143]
      .flatMap((v) => [a, b].map((u) => sewn(button, on.spot(u, v))))
      .join("")
  );
};
/** The kerchief: a roll round the neck, knotted, dotted in white. */
const dots = (at: readonly Pt[]) =>
  at.map(([x, y]) => dot(x, y, 0.9, 0.9, "#fff", 0.95)).join("");
const kerchief = (k: Kit, dir: RedesignView) => {
  const roll = (d: string, spots: readonly Pt[]) =>
    k.form(
      d,
      clothFill(k, "roll", RED, [74, 112, 128, 126]),
      dots(spots) + headShade(k, RED, [108, 122]),
    );
  if (dir === "up")
    return (
      roll("M70 111Q100 121 130 111L131 119Q100 130 69 119Z", [
        [80, 119],
        [90, 122],
        [100, 123],
        [110, 122],
        [120, 119],
      ]) +
      k.form(
        "M84 121Q100 126 116 121Q110 134 100 139Q90 134 84 121Z",
        clothFill(k, "point", RED, [86, 122, 114, 134]),
        dots([
          [94, 127],
          [106, 127],
          [100, 132],
        ]),
      )
    );
  const x = dir === "left" ? 82 : 100;
  return (
    k.form(
      `M${x - 1} 124Q${x - 9} 130 ${x - 10} 137Q${x - 5} 138 ${x} 131Z`,
      clothFill(k, "endl", RED, [x - 9, 126, x, 136]),
      dots([[x - 6, 133]]),
    ) +
    k.form(
      `M${x + 1} 124Q${x + 9} 130 ${x + 10} 137Q${x + 5} 138 ${x} 131Z`,
      clothFill(k, "endr", RED, [x, 126, x + 10, 136]),
      dots([[x + 6, 133]]),
    ) +
    roll(
      dir === "left"
        ? "M74 110Q100 122 126 110L127 117Q100 130 73 118Z"
        : "M70 110Q100 121 130 110L131 118Q100 130 69 118Z",
      [
        [80, 117.6],
        [90, 121],
        [110, 121],
        [120, 117.6],
      ],
    ) +
    k.form(
      `M${x - 4.4} 119Q${x} 116.6 ${x + 4.4} 119Q${x + 5} 125 ${x + 3} 127.6Q${x} 129 ${x - 3} 127.6Q${x - 5} 125 ${x - 4.4} 119Z`,
      clothFill(k, "knot", RED, [x - 4, 118, x + 5, 127]),
      "",
    )
  );
};
const FOLDS: Record<Side, readonly number[]> = {
  front: [-0.8, 0.8],
  side: [0.42, 0.72],
};
export const jacket = (k: Kit, dir: RedesignView) => {
  const view: Side = dir === "left" ? "side" : "front",
    cut = CUT[view],
    on = ROUND[view];
  const { outline, ends } =
    view === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  const bow =
    dir === "up"
      ? line(
          "M100 148Q90 140 86 146Q88 152 100 149Q110 140 114 146Q112 152 100 149M99 150L93 162M101 150L107 162",
          APRON.deep,
          5,
        ) +
        line(
          "M100 148Q90 140 86 146Q88 152 100 149Q110 140 114 146Q112 152 100 149M99 150L93 162M101 150L107 162",
          APRON.base,
          3,
        )
      : "";
  return (
    k.form(
      cut,
      clothFill(k, "jacket", WHITE, [48, 128, 152, 152]),
      FOLDS[view]
        .map((u, i) =>
          fold(k, `j${i}`, on.down(u, 142, 172), 8, WHITE, { depth: 0.6 }),
        )
        .join("") +
        (dir === "down" ? loafShoulders(k, WHITE) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 14, WHITE.deep, 0.6, true) +
        hem(on.level(164), WHITE, TEAL, "#a8ece2", 0.9) +
        (dir === "up"
          ? seam(on.down(0, 112, 170), WHITE, 1.3) +
            line(on.level(WAIST + 1), APRON.deep, 4.4) +
            line(on.level(WAIST + 1), APRON.base, 2.8)
          : closing(on, view) + apron(k, on, view)) +
        headShade(k, WHITE, SHADE),
      { outline },
    ) +
    ends +
    bow +
    kerchief(k, dir)
  );
};
