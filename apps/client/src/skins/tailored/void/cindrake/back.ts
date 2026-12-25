import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import { CINDRAKE_TAIL } from "../../../../champion-redesign/plush/cindrake";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { lames, type Lame } from "../../armor/limbs";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { CAPE, IRON, MOLTEN } from "./iron";
import { hub, wheel } from "./wheel";

/** The cape, from Stage II: its hem eaten by fire, still smoldering. */
const HEM = {
  round:
    "M147 158Q143 153 140 160Q138 168 133 165Q130 158 126 164Q123 172 118 168Q114 161 109 166Q105 172 100 167Q95 172 91 166Q86 161 82 168Q77 172 74 164Q70 158 67 165Q62 168 60 160Q57 153 53 158",
  left: "M160 154Q155 152 153 160Q150 167 146 162Q142 158 140 165Q136 171 131 166Q127 161 123 167Q118 172 113 167L108 168",
};
const CUT = {
  round: `M72 116Q100 128 128 116Q140 134 147 158${HEM.round.replace(/^M\S+ \S+?(?=Q)/, "")}Q60 134 72 116Z`,
  left: `M98 114Q118 112 126 121Q144 136 160 154${HEM.left.replace(/^M\S+ \S+?(?=Q)/, "")}Q98 144 98 114Z`,
};
/** The mark on its back: an anvil, and the sparks it throws. */
const MARK =
  "M87 154H113L109 149H105.6V145Q114.6 144.6 115 139.6H86Q88 144.6 95 145V149H91ZM99 137L100 130L101 137ZM92 137L89 132.4L94 136.6ZM108 137L111 132.4L106 136.6Z";
const cape = (k: Kit, dir: TailorView["dir"]) => {
  const side = dir === "left",
    cut = side ? "left" : "round";
  const folds: readonly (readonly Pt[])[] = side
    ? [
        [
          [112, 120],
          [122, 142],
          [128, 166],
        ],
        [
          [120, 122],
          [136, 142],
          [150, 160],
        ],
      ]
    : [
        [
          [82, 122],
          [76, 144],
          [72, 164],
        ],
        [
          [118, 122],
          [124, 144],
          [128, 164],
        ],
      ];
  return (
    k.form(
      CUT[cut],
      clothFill(k, "cape", CAPE, [62, 130, 140, 160]),
      folds
        .map((run, i) => fold(k, `cf${i}`, run, 8, CAPE, { depth: 0.8 }))
        .join("") +
        line(HEM[cut], "#1a0708", 8, 0.75) +
        line(HEM[cut], IRON.rune, 4.4, 0.9) +
        line(HEM[cut], MOLTEN, 2.6),
    ) + (side ? "" : flat(MARK, MOLTEN, 0.95))
  );
};

/** Cape and wheel hang from its back; the wheel lies over the head from behind. */
export const backpiece =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const cloth = stage < 2 ? "" : cape(k, dir),
      sun = stage < 3 ? "" : wheel(k, dir);
    return dir === "up" ? cloth + sun + (stage < 3 ? "" : hub(k)) : sun + cloth;
  };
/** Its wings fold away under the wheel. */
export const wings = ({ stage }: TailorView): TailoredLayer =>
  stage < 3 ? {} : { keep: "" };

/** The guard on its tail: more lames at each stage, its flame left free. */
const GUARD: readonly Lame[] = [
  { from: 0.52, to: 0.68, ease: [1.6, 2.2], rivet: true },
  { from: 0.64, to: 0.8, ease: [1.6, 2] },
  { from: 0.76, to: 0.94, ease: [1.4, 1.8] },
  { from: 0.38, to: 0.56, ease: [1.6, 2.4] },
  { from: 0.24, to: 0.42, ease: [1.6, 2.4] },
];
/** From the front, at Stage III, its flame burns behind the wheel's rim. */
const BEHIND_THE_WHEEL = "M90 100H150V138H190V190H90Z";
export const tailGuard = ({ dir, stage }: TailorView): TailoredLayer => ({
  ...(dir === "down" && stage === 3 && { keep: BEHIND_THE_WHEEL }),
  over: (k) =>
    lames(
      k,
      "tg",
      CINDRAKE_TAIL,
      GUARD.slice(0, 2 + stage).sort((a, b) => a.from - b.from),
      IRON,
    ),
});
