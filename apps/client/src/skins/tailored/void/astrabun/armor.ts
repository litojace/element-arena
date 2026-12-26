import { group, line } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune } from "../../armor/steel";
import type { Kit, Piece, TailorView } from "../../types";
import { cloak } from "./cloak";
import { DOUBLET, KEYHOLE, STEEL } from "./steel";

/** A breastplate that comes to a point over the belt, as duelists wore them. */
const BREAST: BreastCut = {
  front:
    "M80 111Q100 120 120 111Q128 121 128 133Q126 145 114 151L100 163L86 151Q74 145 72 133Q72 121 80 111Z",
  side: "M82 112Q99 120 113 112Q116 124 115 136L112 150L92 161L79 150Q71.4 142 73 131Q75 119 82 112Z",
  sideBack:
    "M110 112Q121 114 126 127Q129 138 126 147Q119 151 111 150.6Q107 132 110 112Z",
};
const lock = (k: Kit) =>
  plate(
    k,
    "lock",
    "M0 -17Q12 -16 13 -4Q13 6 9 14Q4 19 0 21Q-4 19 -9 14Q-13 6 -13 -4Q-12 -16 0 -17Z",
    STEEL,
    { span: [-11, -13, 11, 16], rim: 1.4 },
  ) +
  opening(k, "keyhole", STEEL, KEYHOLE, [0, 0, 12]) +
  rivets(
    STEEL,
    [
      [-9, -7],
      [9, -7],
    ],
    1.2,
  );
const fluting = "M84 122Q80 136 88 148M116 122Q120 136 112 148";
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: STEEL, quilt: DOUBLET }, view, {
      breast: BREAST,
      emblem: (k, side) =>
        side
          ? group(lock(k), "translate(85 135) scale(.62 .9)")
          : line(fluting, STEEL.deep, 2.4) +
            line(fluting, STEEL.light, 0.9, 0.7) +
            group(lock(k), "translate(100 135) scale(.92)"),
      back: () => rune(STEEL, "M100 122V127M100 131V146", 1.6),
    }) + (view.dir === "up" ? cloak(k, view) : "");

/** From Stage II, on the sword's shoulder: a plate split by the same rift. */
const pauldron = (k: Kit, name: string, stage: number, side = false) =>
  // In profile its top splinter would stand before the jaw.
  (stage < 3 || side
    ? ""
    : plate(k, `${name}s`, "M131 112L147 92L144 116Z", STEEL, {
        span: [132, 98, 147, 112],
        rim: 1.1,
      })) +
  plate(k, `${name}u`, "M137 113L160 101L149 124Z", STEEL, {
    span: [138, 104, 158, 120],
    rim: 1.1,
  }) +
  plate(
    k,
    `${name}b`,
    "M116 124Q134 120 149 131Q150 141 145 147Q131 143 122 137Q117 132 116 124Z",
    STEEL,
    { span: [116, 120, 148, 143], rim: 1.3 },
  ) +
  plate(
    k,
    `${name}a`,
    "M110 119Q120 105.4 136 109.4Q150 114.6 152 131Q134 121 113 126Z",
    STEEL,
    { span: [112, 107, 149, 129], rim: 1.6 },
  ) +
  rune(STEEL, "M121 116Q134 113 144 122", 1.3);
/** The cloak's own shoulder: how it lies there is cloak.ts's. */
export const swordShoulder =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    stage < 2
      ? ""
      : dir === "left"
        ? group(
            pauldron(k, "pn", stage, true),
            "translate(109 126) scale(.74 .92) translate(-131 -122)",
          )
        : dir === "up"
          ? group(pauldron(k, "pr", stage), "translate(200 0) scale(-1 1)")
          : pauldron(k, "pr", stage);
