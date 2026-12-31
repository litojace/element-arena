import { group, mirrored } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { plate, rivets, rune } from "../../armor/steel";
import type { Kit, Piece, TailorView } from "../../types";
import { COAT, leafPlate, THORN, thistle } from "./thorn";

/** A breastplate of bark, split down the grain. */
const BREAST: BreastCut = {
  front:
    "M78 111Q100 121 122 111Q130 121 131 133Q130 146 121 152L110 155L100 160L90 155L79 152Q70 146 69 133Q70 121 78 111Z",
  side: "M80 112Q98 120 113 112Q116 124 115 137L113 151L101 155L92 159L85 154L75 150Q69 143 69.6 133Q71 121 80 112Z",
  sideBack:
    "M109 112Q121 114 126.4 127Q130.4 138 128.4 147.6Q120 151 111 150.4Q107 132 109 112Z",
};
/** Thistle leaves for a skirt. */
const skirt = (k: Kit, dir: TailorView["dir"]) => {
  const one = (name: string, x: number, turn: number, lit: boolean) =>
    group(
      leafPlate(k, name, lit),
      `translate(${x} 148) rotate(${180 - turn}) scale(.66 .54)`,
    );
  return dir === "left"
    ? one("lb", 111, 14, false) + one("la", 80, -8, true)
    : one("la", 76, -18, false) +
        one("lc", 124, 18, false) +
        one("lb", 100, 0, true);
};
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: THORN, quilt: COAT }, view, {
      breast: BREAST,
      emblem: (k, side) =>
        rune(
          THORN,
          side
            ? "M85 147Q79 142 78 134M89 148Q96 143 98 134"
            : "M97 149Q88 143 86 133M103 149Q112 143 114 133",
          1.2,
        ) +
        group(
          thistle(k, "bud"),
          side
            ? "translate(87 148) scale(.42 .6)"
            : "translate(100 149) scale(.6)",
        ),
      back: (k) =>
        rune(THORN, "M100 150Q92 141 90 128M100 150Q108 141 110 128", 1.2),
      hung: skirt,
    });

/** A leaf over each shoulder; from Stage II two more stand up behind it. */
const pauldron = (k: Kit, name: string, stage: number) =>
  (stage < 2
    ? ""
    : group(
        leafPlate(k, `${name}u`, false),
        "translate(126 124) rotate(38) scale(.74 .84)",
      ) +
      group(
        leafPlate(k, `${name}v`),
        "translate(126 124) rotate(72) scale(.84 .94)",
      )) +
  group(
    leafPlate(k, `${name}l`),
    "translate(113 119) rotate(112) scale(1 .96)",
  ) +
  plate(
    k,
    `${name}k`,
    "M108 118Q116 108 127 111Q131 118 127 126Q117 130 110 126Z",
    THORN,
    { span: [109, 110, 128, 126], rim: 1.3 },
  ) +
  rivets(THORN, [[119, 118.6]], 2);
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(
          pauldron(k, "pn", 1),
          "translate(107 126) rotate(40) scale(.72 .8) translate(-126 -120)",
        )
      : pauldron(k, "pr", stage) + mirrored(pauldron(k, "pl", stage));
