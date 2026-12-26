import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { fauld } from "../../armor/harness";
import { plate, rivets, rune } from "../../armor/steel";
import { backCloth, type BackCloth } from "../../back-cloth";
import { clothFill } from "../../fabric";
import type { Kit, Piece, TailorView } from "../../types";
import { eclipsedSun, DARK, flameBlade, QUILT, UMBRA } from "./eclipse";

/**
 * Armor for a barrel: the kit's harness is cut for a narrow chest
 * (armor/harness.ts), so this one has its own coat, girdle and plates.
 */
const COAT = {
  down: "M71 114Q100 118 129 114Q143 124 147 146Q150 157 151 166Q126 173 100 173Q74 173 49 166Q50 157 53 146Q57 124 71 114Z",
  up: "M70 114Q100 118 130 114Q144 124 148 146Q151 157 152 166Q126 173.6 100 173.6Q74 173.6 48 166Q49 157 52 146Q56 124 70 114Z",
  left: "M80 114Q104 106 124 114Q141 122 149 138Q155 152 156 165.6Q132 173 111 173Q88 173 67 166Q66 148 70 134Q73 122 80 114Z",
};
const coat = (k: Kit, dir: TailorView["dir"]) =>
  k.form(
    COAT[dir],
    clothFill(k, "quilt", QUILT, [56, 120, 146, 160]),
    line(
      "M40 130L88 178M56 118L116 178M76 110L144 178M100 106L160 166M160 130L112 178M144 118L84 178M124 110L56 178M100 106L40 166",
      QUILT.deep,
      1.7,
      0.8,
    ),
  );
const BREAST = {
  down: "M78 112Q100 120 122 112Q130 122 129 136Q126 148 100 150Q74 148 71 136Q70 122 78 112Z",
  left: "M80 112Q92 118 104 114Q108 130 104 148Q86 149 70 144Q66 134 71 124Q74 116 80 112Z",
};
/** Bands over the rump, each under the one above, like a pill bug's. */
const RUMP = {
  up: [
    "M54 141Q100 157 146 141L149.6 153Q100 170 50.4 153Z",
    "M60 127Q100 142 140 127L147.4 142Q100 159 52.6 142Z",
    "M70 113Q100 122 130 113L142 129Q100 146 58 129Z",
  ],
  left: [
    "M108 142Q134 149 150 139L154.6 152Q134 163 108 158Z",
    "M108 127Q130 133 144 126L152 141Q134 151 108 147Z",
    "M108 112Q124 111 131 116L145.6 128Q130 137 108 133Z",
  ],
};
const rump = (k: Kit, dir: "up" | "left") =>
  RUMP[dir]
    .map((d, i) =>
      plate(k, `rump${i}`, d, UMBRA, {
        span: [
          dir === "up" ? 60 : 110,
          116 + (2 - i) * 13,
          148,
          134 + (2 - i) * 13,
        ],
        rim: 1.4,
      }),
    )
    .join("") +
  rivets(
    UMBRA,
    dir === "up"
      ? [
          [62, 147],
          [138, 147],
          [66, 134],
          [134, 134],
        ]
      : [
          [147, 145],
          [141, 131],
        ],
    1.5,
  );
/** The girdle: two broad bands of steel, the light cut in the lower one. */
const girdle = (k: Kit, side: boolean) => {
  const x = side ? 111 : 100,
    half = side ? 41 : 47;
  return (
    fauld(k, "g2", UMBRA, 155, half + 1, x) +
    rune(UMBRA, `M${x - half + 6} 161Q${x} 171.4 ${x + half - 6} 161`, 1.2) +
    fauld(k, "g1", UMBRA, 147, half - 1, x)
  );
};
/** The eclipse as an emblem, small enough to keep its shape in a fight. */
const emblem = (k: Kit, r: number, at: string) =>
  group(eclipsedSun(k, "emblem", r, { flames: 12 }), at);

/** From Stage II, a cape the color of noon gone dark. */
const HEM = {
  up: "M154 162Q128 175 100 175Q72 175 46 162",
  left: "M171 158Q152 173 126 170",
};
const CAPE: BackCloth = {
  cloth: DARK,
  cut: {
    up: "M72 116Q100 126 128 116Q146 136 154 162Q128 175 100 175Q72 175 46 162Q54 136 72 116Z",
    left: "M112 114Q132 112 142 122Q158 138 171 158Q152 173 126 170Q115 142 112 114Z",
  },
  worked: (dir) =>
    line(HEM[dir], UMBRA.rune, 9, 0.9) + line(HEM[dir], UMBRA.hot, 2.4),
};
export const cape = (k: Kit) => backCloth(k, "cape", "left", CAPE);
export const armor =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    coat(k, dir) +
    girdle(k, dir === "left") +
    (dir === "down"
      ? plate(k, "breast", BREAST.down, UMBRA, {
          span: [76, 114, 126, 148],
          inner: line("M74 140Q100 152 126 140", UMBRA.deep, 2.6),
        }) + emblem(k, 6.6, "translate(100 138)")
      : dir === "left"
        ? rump(k, "left") +
          plate(k, "breast", BREAST.left, UMBRA, {
            span: [70, 114, 106, 146],
          }) +
          emblem(k, 6.4, "translate(80 134) scale(.72 1)")
        : rump(k, "up") +
          (stage < 2
            ? emblem(k, 8.4, "translate(100 141)")
            : backCloth(k, "cape", "up", CAPE) +
              emblem(k, 12, "translate(100 149)")));

/** Domes over the shoulders, a crescent of light in each. */
const DOME =
  "M-19 11Q-22 -5 -9 -13Q3 -18 14 -9Q22 0 21 13Q11 6 0 7Q-11 7 -19 11Z";
const dome = (k: Kit, name: string, stage: number) =>
  (stage < 2
    ? ""
    : flameBlade(k, `${name}a`, {
        at: [2, -8],
        turn: 34,
        long: 21,
        half: 4.4,
      }) +
      flameBlade(k, `${name}b`, {
        at: [12, -2],
        turn: 66,
        long: 22,
        half: 4.4,
      })) +
  plate(k, name, DOME, UMBRA, {
    span: [-17, -12, 18, 12],
    rim: 1.5,
    inner: flat("M-12 0Q-6 -9 5 -9Q-4 -5 -6 2Z", UMBRA.edge, 0.4),
  }) +
  rune(UMBRA, "M-10 3Q0 -3 13 4", 1.3);
export const pauldrons =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(
          dome(k, "pn", Math.min(stage, 1)),
          "translate(112 125) scale(.92)",
        )
      : group(dome(k, "pr", stage), "translate(136 122) rotate(18)") +
        mirrored(group(dome(k, "pl", stage), "translate(136 122) rotate(18)"));
