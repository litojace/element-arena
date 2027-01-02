import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import { browPlace, edgeOn, type EdgePlace } from "../../props/edge-on";
import { headPast } from "../../round-head";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf, seatOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { garment, SHIRT, sideOf } from "../garment";

const INK = "#1c1a48";
const RED = fabric("silk", "#e02c44", { light: "#ff9d8e", deep: "#7e0e2a" }),
  GOLD = fabric("silk", "#ffc93a", { light: "#fff4b8", deep: "#b0620f" }),
  WHITE = "#fff6e6";
const STAR =
  "M0 -8L2.3 -2.8L8 -2.4L3.6 1.3L5 6.8L0 3.8L-5 6.8L-3.6 1.3L-8 -2.4L-2.3 -2.8Z";
const star = (size: number, fill = GOLD.base) =>
  group(path(STAR, fill, ' stroke-width="1.8"'), `scale(${size})`);

// ---------------------------------------------------------------- The mask
/**
 * The opening goes round the whole face: brows, cheeks and mouth are the
 * champion's own, and the ears come out at the sides.
 */
const FACE = {
  down: "M62 92Q60 74 78 69Q92 66 100 74Q108 66 122 69Q140 74 138 92Q138 108 127 116Q113 121.6 100 121.6Q87 121.6 73 116Q62 108 62 92Z",
  left: "M30 74Q58 71 72 69Q92 68 100 82Q105 96 98 108Q92 117 82 119Q60 120 30 112Z",
} as const;
/** A flame of gold at each temple, pointing back. */
const FLAMES = {
  down: "M59 98Q50 84 60 72Q66 63 80 59Q74 65 76 69Q63 74 62 92ZM141 98Q150 84 140 72Q134 63 120 59Q126 65 124 69Q137 74 138 92Z",
  left: "M84 60Q104 58 118 72Q110 71 107 76Q122 82 125 97Q115 90 108 93Q113 104 107 114Q104 106 98 108Q105 96 100 82Q94 70 80 69Z",
} as const;
/** In profile, sewn on the mask's front edge. */
const STAR_ASIDE: EdgePlace = {
  ...browPlace("coilemur", 64.4, 0.2),
  turn: 26,
  size: 0.86,
};
const mask = (k: Kit, dir: RedesignView) => {
  const skull = headPast(dir, 0.5);
  const cloth = clothFill(k, "mask", RED, [66, 60, 134, 112]);
  if (dir === "up") {
    // Closed behind with one lace, crossed all the way down.
    const holes = [68, 77, 86, 95, 104, 113];
    const cross = holes
      .slice(1)
      .map((y, i) => `M94 ${holes[i]}L106 ${y}M106 ${holes[i]}L94 ${y}`)
      .join("");
    return (
      path(skull, cloth) +
      k.cut(
        flat("M95 58H105Q107 90 104 124H96Q93 90 95 58Z", INK) +
          line("M92 56Q89 90 92 124M108 56Q111 90 108 124", GOLD.deep, 6) +
          line("M92 56Q89 90 92 124M108 56Q111 90 108 124", GOLD.base, 4) +
          [
            "M56 84Q74 78 82 92Q70 92 60 104Z",
            "M144 84Q126 78 118 92Q130 92 140 104Z",
          ]
            .map((d) => path(d, GOLD.base, ' stroke-width="1.6"'))
            .join("") +
          line(cross, INK, 3.4) +
          line(cross, WHITE, 1.8),
        skull,
      ) +
      line("M100 115Q92 118 88 124M100 115Q108 118 113 123", INK, 3.6) +
      line("M100 115Q92 118 88 124M100 115Q108 118 113 123", WHITE, 1.8)
    );
  }
  const face = FACE[dir];
  return (
    k.cut(
      `<path d="M0 0H200V200H0Z${face}" fill="${cloth}" fill-rule="evenodd"/>` +
        path(FLAMES[dir], GOLD.base, ' stroke-width="1.6"') +
        line(face, INK, 6.4) +
        line(face, WHITE, 4),
      skull,
    ) +
    line(skull, INK, 2.1) +
    (dir === "down"
      ? group(star(0.72), "translate(100 62.4)")
      : edgeOn(STAR_ASIDE, {
          shape: STAR,
          wall: GOLD.deep,
          face: star(1),
          deep: 1.1,
          wide: 0.66,
        }))
  );
};

// ---------------------------------------------------------------- The suit
/** The champion's belt: a wide strap, a big oval plate and two small ones. */
const belt = (k: Kit, on: Drape, dir: RedesignView) => {
  const v = 147;
  const plate = (u: number, size: number, mark: string) =>
    sewn(
      dot(0, 0, 11, 8.6, INK) +
        `<ellipse rx="9.4" ry="7" fill="${k.linear(
          "plate",
          [-8, -6, 8, 7],
          [
            [0, GOLD.light],
            [0.45, GOLD.base],
            [1, GOLD.deep],
          ],
        )}"/>` +
        `<ellipse rx="7" ry="4.8" fill="none" stroke="${GOLD.deep}" stroke-width="1"/>` +
        mark,
      on.spot(u, v),
      size,
    );
  return (
    line(on.level(v), INK, 11) +
    line(on.level(v), "#fff6e6", 8) +
    line(on.level(v + 2.6), "#c4a9a4", 2, 0.7) +
    (dir === "up"
      ? ""
      : (dir === "left" ? [-0.5, 0.42] : [0, -0.66, 0.66])
          .map((u, i) =>
            plate(
              u,
              i ? 0.62 : 1.12,
              i ? "" : group(star(0.52, RED.base), "translate(0 .4)"),
            ),
          )
          .join(""))
  );
};
const suit = (k: Kit, dir: RedesignView) =>
  seatOf(k, dir, RED) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: RED,
    ink: INK,
    folds: [],
    sewnOn: (kit, on) => {
      const side = (u: number, wide: number) =>
        line(smooth(on.down(u, 104, 164), false), GOLD.base, wide);
      return (
        (dir === "left" ? side(0.1, 7) : side(-0.8, 7) + side(0.8, 7)) +
        (dir === "up"
          ? ""
          : sewn(star(1.08), on.spot(dir === "left" ? -0.52 : 0, 133))) +
        belt(kit, on, dir)
      );
    },
  });
const { front, left, side, far } = ARM_POSES.coilemur;
/** Short, clear of the coils it wears on its arms. */
const sleeves = pairOfSleeves(
  {
    fabric: RED,
    ink: INK,
    ease: [2.4, 2.8, 3.2],
    cuff: { fabric: GOLD, share: 0.24, line: GOLD.light },
  },
  {
    front: endingAt(front, 0.36),
    left: endingAt(left, 0.36),
    near: endingAt(side, 0.38),
    far: endingAt(far, 0.36),
  },
);
/** The cape a wrestler comes to the ring in, tied under the chin. */
const CAPE = {
  front: {
    shape:
      "M82 108Q66 116 58 132Q51 148 47.6 162Q58 167.4 70 164.6Q84 169 100 166Q116 169 130 164.6Q142 167.4 152.4 162Q149 148 142 132Q134 116 118 108Z",
    hem: "M47.6 162Q58 167.4 70 164.6Q84 169 100 166Q116 169 130 164.6Q142 167.4 152.4 162",
  },
  side: {
    shape:
      "M94 108Q112 106 122 116Q138 132 148 160Q138 167 126 164Q116 167.4 106 164Q104 136 94 108Z",
    hem: "M148 160Q138 167 126 164Q116 167.4 106 164",
  },
} as const;
const cape = (k: Kit, dir: RedesignView) => {
  const { shape, hem } = CAPE[sideOf(dir)];
  const runs: readonly (readonly Pt[])[] =
    dir === "left"
      ? [
          [
            [112, 116],
            [124, 138],
            [128, 168],
          ],
        ]
      : [
          [
            [80, 118],
            [72, 140],
            [69, 170],
          ],
          [
            [100, 118],
            [100, 142],
            [100, 170],
          ],
          [
            [120, 118],
            [128, 140],
            [131, 170],
          ],
        ];
  return k.form(
    shape,
    clothFill(k, "cape", GOLD, [60, 118, 140, 156]),
    runs
      .map((run, i) => fold(k, `cape${i}`, run, 8, GOLD, { depth: 0.7 }))
      .join("") +
      line(hem, RED.deep, 9) +
      line(hem, RED.base, 6.6) +
      (dir === "up" ? group(star(2, RED.base), "translate(100 140)") : ""),
  );
};
/** Its collar: a cord across the chest between two gold studs. */
const tied = (dir: RedesignView) => {
  const [a, b, y] = dir === "left" ? [78, 116, 117] : [78, 122, 117];
  const cord = `M${a} ${y}Q${(a + b) / 2 - (dir === "left" ? 6 : 0)} ${y + 9} ${b} ${y}`;
  return (
    line(cord, INK, 5.6) +
    line(cord, GOLD.base, 3.4) +
    line(cord, GOLD.light, 1, 0.8) +
    [a, b]
      .map((x) => dot(x, y, 4, 4, INK) + dot(x, y - 0.3, 2.8, 2.8, GOLD.base))
      .join("")
  );
};

/**
 * Coilemur "Luchador": a wrestler of the lucha libre coming to the ring, in a
 * laced mask open round the whole face, a champion's belt and a cape.
 */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [164, 167], on: "backpiece" },
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      ...trousersOf(dir, RED),
      body: {
        over: (k) => suit(k, dir) + (dir === "up" ? "" : tied(dir)),
      },
      backpiece: { over: (k) => cape(k, dir) },
      head: { over: (k) => mask(k, dir) },
      flame: { keep: "" },
    };
  },
};
