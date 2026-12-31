import { group, line } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { plate, rivets, rune } from "../../armor/steel";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { openEye } from "./eye";
import { IRON, QUILT, ROBE } from "./iron";

/** A breastplate with a keel, as a bird's own breastbone has. */
const KEEL: BreastCut = {
  front:
    "M80 112Q100 121 120 112Q129 119 130 131Q130 143 122 149Q111 153 100 160Q89 153 78 149Q70 143 70 131Q71 119 80 112Z",
  side: "M80 113Q98 121 113 113Q115 124 113.6 134Q113 144 115 151Q101 153 90 157Q75 151 70.6 144Q68 136 71 126Q74 118 80 113Z",
  sideBack:
    "M109 112Q122 114 127 127Q130 138 128.6 148Q121 152 111 151.8Q107 132 109 112Z",
};
/** The judge's robe under it, to the talons. */
const SKIRT = {
  round:
    "M72 146Q100 158 128 146L134 166L126 171L120 167L111 173L100 168L89 173L80 167L74 171L66 166Z",
  left: "M74 146Q100 158 127 146L133 165L126 171L118 167L110 173L100 168L91 173L82 167L75 170L69 165Z",
};
const skirt = (k: Kit, dir: TailorView["dir"]) => {
  const side = dir === "left";
  return (
    k.form(
      side ? SKIRT.left : SKIRT.round,
      clothFill(k, "skirt", ROBE, [70, 150, 130, 166]),
      [-20, -8, 6, 19]
        .map((x, i) =>
          fold(
            k,
            `sk${i}`,
            [
              [100 + x * 0.8, 148],
              [100 + x, 160],
              [100 + x * 1.15, 174],
            ],
            7,
            ROBE,
            { depth: 0.8 },
          ),
        )
        .join("") + line(side ? SKIRT.left : SKIRT.round, IRON.rune, 2.4, 0.7),
    ) +
    plate(
      k,
      "belt",
      side
        ? "M72 145Q100 156 129 145L130 151.6Q100 163 71 151.6Z"
        : "M70 145Q100 156 130 145L131 151.6Q100 163 69 151.6Z",
      IRON,
      { span: [70, 146, 130, 158], rim: 1.2 },
    ) +
    rivets(
      IRON,
      [
        [80, 151.6],
        [120, 151.6],
      ],
      1.4,
    )
  );
};
export const armor = (view: TailorView) => (k: Kit) =>
  harness(k, { steel: IRON, quilt: QUILT }, view, {
    breast: KEEL,
    emblem: (k, side) =>
      rune(IRON, side ? "M84 128V136" : "M92 128L100 132L108 128", 1.4),
    back: (k) =>
      rune(IRON, "M88 124L100 128L112 124", 1.4) +
      group(openEye(k, "backeye", "scale(.78)"), "translate(100 139)"),
    hung: skirt,
  });
