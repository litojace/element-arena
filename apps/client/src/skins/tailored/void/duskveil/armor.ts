import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune } from "../../armor/steel";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import {
  WRAITH_CUFF,
  type WraithSleeve,
  wraithRobe,
  wraithSleeves,
} from "../../wraith";
import { CRIMSON, INK, STEEL, thorn, VELVET } from "./crimson";

/** A breastplate drawn in at the waist, a drop of light on the heart. */
const BREAST: BreastCut = {
  front:
    "M80 111Q100 121 120 111Q127 121 127 131Q124 143 116 149L100 162L84 149Q76 143 73 131Q73 121 80 111Z",
  side: "M84 112Q100 120 114 112Q118 124 116 136L112 150L96 159L82 150Q76 142 76.6 132Q77 121 84 112Z",
  sideBack:
    "M111 112Q122 114 126 127Q128 138 124 147Q118 151 112 150.4Q108 132 111 112Z",
};
const heart = (k: Kit) =>
  plate(k, "seat", "M0 -14Q13 3 0 17Q-13 3 0 -14Z", STEEL, {
    span: [-8, -10, 8, 12],
    rim: 1.3,
  }) +
  opening(k, "heart", STEEL, "M0 -9.4Q8.6 3 0 12Q-8.6 3 0 -9.4Z", [0, 2, 11]) +
  rune(STEEL, "M-9 -9Q-15 -6 -17 1M9 -9Q15 -6 17 1", 1.3);
/** The tabard under the point of the plate. */
const tabard = (k: Kit, dir: TailorView["dir"]) => {
  const side = dir === "left";
  return k.form(
    side
      ? "M86 142L108 144L111 168L103 163L97 175L91 164L83 168Z"
      : "M86 142H114L119 168L109 163L100 177L91 163L81 168Z",
    clothFill(k, "tab", CRIMSON, [84, 142, 118, 172]),
    fold(
      k,
      "tf",
      [
        [side ? 97 : 100, 142],
        [side ? 97 : 100, 156],
        [side ? 97 : 100, 176],
      ],
      9,
      CRIMSON,
    ),
  );
};
const HEM = "M54 168Q100 184 146 168";
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    wraithRobe(
      k,
      view.dir,
      VELVET,
      line(HEM, STEEL.rune, 13, 0.32) + line(HEM, CRIMSON.base, 7, 0.7),
    ) +
    harness(k, { steel: STEEL, quilt: VELVET }, view, {
      breast: BREAST,
      emblem: (k, side) =>
        group(
          heart(k),
          side
            ? "translate(90 134) scale(.72 .92)"
            : "translate(100 135) scale(.94)",
        ),
      back: () =>
        rune(STEEL, "M94 123Q89 137 99 150M106 123Q111 137 101 150", 1.5),
      hung: tabard,
    });

/** A claw of steel over its little hand. */
const claws = (k: Kit) =>
  [
    [134.6, -14],
    [140, 0],
    [145.4, 14],
  ]
    .map(([x, turn], i) =>
      group(
        plate(
          k,
          `cl${i}`,
          "M-3 -4Q0 -6.4 3 -4L1.6 4Q.8 8.6 0 9.6Q-.8 8.6 -1.6 4Z",
          STEEL,
          {
            span: [-3, -5, 3, 7],
            rim: 0.9,
          },
        ),
        `translate(${x} 157) rotate(${-turn!})`,
      ),
    )
    .join("");
/** A wide velvet sleeve lined with crimson, two lames down the arm. */
const sleeve =
  (stage: number): WraithSleeve =>
  (k, cut) =>
    claws(k) +
    k.form(
      cut.cloth,
      clothFill(k, "sleeve", VELVET, [116, 120, 150, 156]),
      flat(WRAITH_CUFF, CRIMSON.base) +
        line("M126 149Q140 154 152 146", CRIMSON.light, 1.8, 0.9),
      { outline: cut.edge },
    ) +
    plate(
      k,
      "vambrace",
      "M128 132Q140 129 149 136L152 145Q140 151 127.4 147Q129.6 140 128 132Z",
      STEEL,
      { span: [128, 130, 150, 146], rim: 1.3 },
    ) +
    rune(STEEL, "M132 141Q140 143 147 140", 1.3) +
    (stage < 2 ? "" : thorn(k, "elbow", 150, 138, 15, 58, 4.4));
export const sleeves = (view: TailorView) =>
  wraithSleeves(view, sleeve(view.stage), INK);

/** Three plates to a shoulder like a folded wing, thorns on it from Stage II. */
const spaulder = (k: Kit, name: string, stage: number) =>
  (stage < 2
    ? ""
    : thorn(k, `${name}t`, 141, 116, 13 + stage * 3, 34, 4.6) +
      (stage < 3 ? "" : thorn(k, `${name}u`, 130, 111, 15, 14, 4.2))) +
  [
    "M118 124Q138 122 151 138L147 143Q134 132 118 134Z",
    "M115 118Q136 114 152 129L150 137Q134 125 115 128Z",
    "M111 113Q131 104 149 119L149 129Q132 117 112 123Z",
  ]
    .map((d, i) =>
      plate(k, `${name}${i}`, d, STEEL, {
        span: [114, 108, 150, 136],
        rim: 1.2,
      }),
    )
    .join("") +
  rivets(STEEL, [[121, 115.4]], 1.8);
export const shoulders = (k: Kit, { dir, stage }: TailorView) =>
  dir === "left"
    ? group(
        spaulder(k, "pn", stage),
        "translate(112 126) scale(.8 .96) translate(-130 -122)",
      )
    : spaulder(k, "pr", stage) + mirrored(spaulder(k, "pl", stage));
