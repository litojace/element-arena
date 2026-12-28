import { flat, group, line } from "../../../../champion-redesign/kit";
import { leaf } from "../../../../champion-redesign/plants";
import { clothFill } from "../../fabric";
import { headShade, stitches } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { beads, goldLine, goldRod, goldwork } from "../../vestment/porcelain";
import { pleatedRobe } from "../../vestment/robe";
import { INK, LEAF, LINEN, PEONY, WARE, YOUNG } from "./ware";

/** A gardener's apron over a skirt like a flower turned over. */
const APRON = {
  down: "M86 116H114L118 138Q124 152 121 160Q111 167 100 164Q89 167 79 160Q76 152 82 138Z",
  left: "M78 117L95 116L97 138Q102 152 99 161Q91 167 84 164Q76 166 70 160Q69 150 74 138Z",
};
const HEM = {
  down: "M78 158Q88 165 100 161.6Q112 165 122 158",
  left: "M69 158Q77 164 84 161.4Q92 165 100 158",
};
const WAIST = {
  round: "M71 139Q100 148 129 139",
  left: "M74 139Q100 147 128 139",
};
/** What is in the pocket: a fork and a trowel, and from Stage II a rose cane. */
const pocket = (k: Kit, stage: number) =>
  goldRod("M-5 0V-9", INK, 2.6) +
  goldRod("M4 0V-7", INK, 2.6) +
  line("M4 -7V-10", INK, 5.4) +
  line("M4 -7V-10", WARE.glaze, 2.6) +
  goldwork(
    k,
    "fork",
    "M-9 -8V-15H-7V-11H-6V-15H-4V-11H-3V-15H-1V-8Z",
    [-9, -15, -1, -8],
  ) +
  (stage < 2
    ? ""
    : leaf([0, 0], [-1, -12], 3, YOUNG) + leaf([8, 0], [14, -9], 3, LEAF)) +
  k.form(
    "M-12 -2H12L10.6 10Q0 14 -10.6 10Z",
    clothFill(k, "pocket", PEONY, [-10, -2, 10, 11]),
    stitches("M-10 1H10", WARE.light, 1.2),
  );
/** The bow it is tied in behind. */
const bow = (k: Kit) => {
  const fill = clothFill(k, "bow", LINEN, [-16, -6, 16, 14]);
  const one = (way: 1 | -1) =>
    group(
      k.form("M0 2Q8 10 7 22L13 18L18 21Q15 8 3 0Z", fill, "") +
        k.form("M0 0Q8 -11 18 -8Q22 1 16 7Q8 8 0 0Z", fill, ""),
      `scale(${way} 1)`,
    );
  return (
    one(1) + one(-1) + goldwork(k, "tie", "M-4 -4H4V5H-4Z", [-4, -4, 4, 5])
  );
};
export const smock =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    pleatedRobe(k, dir, PEONY, WARE.pool) +
    (dir === "up"
      ? line(WAIST.round, INK, 8.6) +
        line(WAIST.round, LINEN.base, 5.6) +
        group(bow(k), "translate(100 143)")
      : k.form(
          APRON[dir],
          clothFill(k, "apron", LINEN, [80, 120, 120, 160]),
          line(HEM[dir], WARE.glaze, 5, 0.85) +
            goldLine(HEM[dir], 1.2) +
            headShade(k, LINEN),
        ) +
        line(WAIST[dir === "left" ? "left" : "round"], INK, 7.4) +
        line(WAIST[dir === "left" ? "left" : "round"], LINEN.base, 4.6) +
        group(
          pocket(k, stage),
          dir === "left"
            ? "translate(84 150) scale(.68 .9)"
            : "translate(100 150)",
        ));

/** A collar of leaves, as under any flower: a second row from Stage II. */
type Blade = readonly [x: number, y: number, tx: number, ty: number];
const COLLAR: Record<TailorView["dir"], readonly (readonly Blade[])[]> = {
  down: [
    [
      [76, 117, 52, 133],
      [124, 117, 148, 133],
      [84, 121, 66, 144],
      [116, 121, 134, 144],
    ],
    [
      [80, 118, 60, 126],
      [120, 118, 140, 126],
      [89, 121, 78, 141],
      [111, 121, 122, 141],
      [100, 121, 100, 144],
    ],
  ],
  left: [
    [
      [118, 118, 136, 136],
      [104, 122, 112, 145],
      [82, 120, 70, 138],
    ],
    [
      [112, 119, 128, 130],
      [96, 122, 99, 142],
      [80, 119, 68, 130],
      [88, 121, 82, 141],
    ],
  ],
  up: [],
};
export const leafCollar =
  ({ dir, stage }: TailorView): Piece =>
  () => {
    const [under = [], over = []] = COLLAR[dir];
    const row = (blades: readonly Blade[], tones: typeof LEAF) =>
      blades
        .map(([x, y, tx, ty]) => leaf([x, y], [tx, ty], 6.4, tones))
        .join("");
    return (stage < 2 ? "" : row(under, LEAF)) + row(over, YOUNG);
  };
const NECK = {
  down: "M72 114Q100 126 128 114",
  left: "M76 117Q99 128 124 115",
  up: "M72 112Q100 121 128 112",
};
export const ribbon =
  ({ dir }: TailorView): Piece =>
  (k) =>
    line(NECK[dir], INK, 9.4) +
    line(NECK[dir], clothFill(k, "collar", PEONY, [72, 112, 130, 126]), 6.4) +
    line(NECK[dir], PEONY.light, 1.6, 0.8) +
    (dir === "up"
      ? ""
      : group(
          flat("M0 0Q-9 -8 -14 -3Q-14 5 0 3Q14 5 14 -3Q9 -8 0 0Z", INK) +
            group(
              flat(
                "M0 0Q-9 -8 -14 -3Q-14 5 0 3Q14 5 14 -3Q9 -8 0 0Z",
                clothFill(k, "rib", PEONY, [-12, -5, 12, 4]),
              ),
              "translate(0 -.2) scale(.8 .7)",
            ) +
            beads([[0, 0.4]], 2.6),
          dir === "left"
            ? "translate(86 124) scale(.72 .9)"
            : "translate(100 121)",
        ));
