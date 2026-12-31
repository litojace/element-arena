import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { crystal } from "../../crystal";
import { clothFill } from "../../fabric";
import { fold, headShade, stitches } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import {
  beads,
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { DENIM, INK, KERCHIEF, SHIRT, TOPAZ, WARE } from "./ware";

/**
 * A miner's dungarees over a clean shirt (it is always the same clean shirt),
 * with a bib of glazed ware and what it found today in the pocket.
 */
const SHIRTED = {
  round:
    "M81 111Q100 117 119 111Q128 119 130 134Q132 144 132 152H68Q68 144 70 134Q72 119 81 111Z",
  left: "M85 111Q100 116 115 111Q125 119 128 134Q130 144 131 152H70Q71 142 73 132Q77 118 85 111Z",
};
const TROUSERS = {
  round:
    "M70 138Q100 148 130 138Q134 152 134.6 167Q119 173.6 104 170L100 163L96 170Q81 173.6 65.4 167Q66 152 70 138Z",
  left: "M73 138Q100 147 129 138Q134 152 135 167Q120 173.6 106 170L101 163L95 170Q82 173.6 67.6 167Q68 152 73 138Z",
};
const TURN_UPS = {
  round: "M64 164Q81 170 97 167M103 167Q119 170 136 164",
  left: "M66 164Q82 170 96 167M105 167Q120 170 137 164",
};
const BIB = {
  down: "M83 121Q100 125 117 121L121 147Q100 154 79 147Z",
  left: "M78 119Q86 122 94 121L97 148Q86 152 75 147Q74 132 78 119Z",
};
const STRAPS = {
  down: "M83 113L87 124M117 113L113 124",
  left: "M92 112Q98 116 92 124M112 112Q122 128 124 143",
  up: "M82 113L112 142M118 113L88 142",
};
const straps = (dir: TailorView["dir"]) =>
  line(STRAPS[dir], INK, 9.6) +
  line(STRAPS[dir], DENIM.base, 6.4) +
  stitches(STRAPS[dir], WARE.light, 1.1);
/** The pocket on the bib, and the find of the day looking out of it. */
const pocket = (k: Kit, stage: number) =>
  crystal(k, "find", { x: -2, y: -1, tall: 13, half: 3.8, turn: -10 }, TOPAZ) +
  (stage < 2
    ? ""
    : crystal(
        k,
        "find2",
        { x: 5, y: -1, tall: 10, half: 3.2, turn: 18 },
        TOPAZ,
      )) +
  tile(k, "pocket", "M-11 -3Q0 0 11 -3L9.4 9Q0 14 -9.4 9Z", WARE, {
    span: [-10, -3, 10, 11],
    colored: true,
    rim: 1.1,
    inner: gloss("M-7.6 1.6L-6.8 6", 1.6),
  });
const BUCKLES = {
  down: [
    [87.4, 125.4],
    [112.6, 125.4],
  ],
  left: [[90.6, 125]],
} as const;
export const dungarees =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      k.form(
        SHIRTED[cut],
        clothFill(k, "shirt", SHIRT, [72, 114, 128, 146]),
        headShade(k, SHIRT),
      ) +
      straps(dir) +
      k.form(
        TROUSERS[cut],
        clothFill(k, "denim", DENIM, [70, 142, 130, 166]),
        [76, 90, 110, 124]
          .map((x, i) =>
            fold(
              k,
              `t${i}`,
              [
                [x, 146],
                [x + (x < 100 ? -2 : 2), 158],
                [x + (x < 100 ? -3 : 3), 172],
              ],
              7,
              DENIM,
              { depth: 0.6 },
            ),
          )
          .join("") +
          line(TURN_UPS[cut], SHIRT.base, 8) +
          line(TURN_UPS[cut], DENIM.deep, 1.4, 0.6),
      ) +
      (dir === "up"
        ? goldwork(k, "crossing", "M91 124H109V134H91Z", [91, 124, 109, 134])
        : tile(k, "bib", BIB[dir], WARE, {
            span: dir === "left" ? [76, 120, 96, 148] : [82, 122, 119, 150],
            rim: 1.4,
            inner: gloss(
              dir === "left" ? "M79 126L78 138" : "M85.6 128L83.6 142",
              2,
            ),
          }) +
          beads(BUCKLES[dir], 2.6) +
          group(
            pocket(k, stage),
            dir === "left"
              ? "translate(85 143) scale(.66 .92)"
              : "translate(100 143)",
          ))
    );
  };

/** A coil of climbing rope on the hip, from Stage II: gold wire, bound once. */
const TURNS =
  "M-8 0A8 11 0 1 1 8 0A8 11 0 1 1 -8 0ZM-5 3A7 10 0 1 1 9 3A7 10 0 1 1 -5 3Z";
const coil = (k: Kit, dir: TailorView["dir"]) =>
  group(
    goldRod(TURNS, INK, 4) +
      tile(k, "bound", "M-5 -13H6V-5H-5Z", WARE, {
        span: [-5, -13, 6, -5],
        colored: true,
        rim: 0.9,
      }),
    dir === "left" ? "translate(118 154) scale(.9)" : "translate(126 154)",
  );

/** The kerchief round its neck, and the points it is tied in. */
const SCARF = {
  down: "M70 112Q100 124 130 112Q137 117 135 123Q119 131.6 100 131.6Q81 131.6 65 123Q63 117 70 112Z",
  left: "M76 114Q98 126 125 113Q133 119 131 127Q112 136 96 132Q88 132 82 129Q74 126 72 120Q73 116 76 114Z",
  up: "M70 113Q100 122 130 113Q138 119 136 126Q122 134 112 136L100 148L88 136Q78 134 64 126Q62 119 70 113Z",
};
const DOTS = {
  down: [
    [74, 119],
    [86, 124.6],
    [100, 126.4],
  ],
  left: [
    [105, 128],
    [116, 125],
    [125, 120],
  ],
  up: [
    [76, 122],
    [88, 128],
    [100, 132],
    [112, 128],
    [124, 122],
  ],
} as const;
const knot = (k: Kit) => {
  const end = "M2 2Q12 2 17 11Q8 14 1 6Z";
  const fill = clothFill(k, "tie", KERCHIEF, [-14, 0, 14, 10]);
  return (
    k.form(end, fill, "") +
    group(k.form(end, fill, ""), "scale(-1 1)") +
    goldwork(
      k,
      "ring",
      "M-6 0Q-6 -6 0 -6Q6 -6 6 0Q6 6 0 6Q-6 6 -6 0Z",
      [-5, -5, 5, 5],
    )
  );
};
export const kerchief =
  ({ dir }: TailorView): Piece =>
  (k) =>
    k.form(
      SCARF[dir],
      clothFill(k, "collar", KERCHIEF, [68, 114, 132, 134]),
      DOTS[dir]
        .map(([x, y]) => flat(`M${x} ${y - 2}l2 2l-2 2l-2 -2Z`, "#ffffff"))
        .join("") + line(SCARF[dir], KERCHIEF.deep, 3, 0.35),
    ) +
    (dir === "up"
      ? ""
      : group(
          knot(k),
          dir === "left"
            ? "translate(78 126) scale(.62)"
            : "translate(119 126) rotate(-14) scale(.84)",
        ));

/** Pads on its shoulders: two slabs of ware, split along the grain. */
const SLAB = "M-16 5Q-17 -7 -5 -9Q8 -12 15 -3Q19 5 13 9Q-1 13 -16 5Z";
const pad = (k: Kit, name: string) =>
  tile(k, name, SLAB, WARE, {
    span: [-14, -9, 14, 10],
    rim: 1.3,
    inner:
      line("M-17 5Q0 12 17 6", WARE.glaze, 6, 0.9) +
      goldLine("M-14 1Q0 7 16 1", 1.1) +
      gloss("M-11 -2Q-8 -6 -2 -6.4", 2),
  });
export const pads =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    if (dir === "left")
      return (
        group(pad(k, "pn"), "translate(110 128) scale(.86 .96)") +
        (stage > 1 ? coil(k, dir) : "")
      );
    const one = (name: string) =>
      group(pad(k, name), "translate(134 125) rotate(26) scale(.86)");
    return (
      one("pr") +
      mirrored(one("pl")) +
      (stage > 1 && dir === "down" ? coil(k, dir) : "")
    );
  };
