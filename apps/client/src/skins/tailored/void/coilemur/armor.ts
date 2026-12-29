import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune, steelFill } from "../../armor/steel";
import { cutWhole } from "../../over-tail/cut-whole";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit, Piece, TailorView } from "../../types";
import { GUNMETAL, INK, insulator, RUBBER } from "./iron";

/** A breastplate like the door of a fuse box, two big switches on it. */
const BOX: BreastCut = {
  front:
    "M78 112Q100 121 122 112Q130 120 130.6 134Q131 146 126 150.6Q113 156 100 156Q87 156 74 150.6Q69 146 69.4 134Q70 120 78 112Z",
  side: "M80 113Q98 121 113 113Q115 124 114 134Q113 144 116 152Q104 156 92 155Q78 153.6 72 147Q68.6 137 72 126Q75 118 80 113Z",
  sideBack:
    "M109 112Q121 114 126.4 127Q130.6 138 129 147.6Q121 151.6 111 151.4Q107 132 109 112Z",
};
/** A switch in its slot, thrown up or down, round (0, 0). */
const lever = (k: Kit, name: string, x: number, up: boolean) =>
  group(
    opening(k, name, GUNMETAL, "M-2.6 -7.4H2.6V7.4H-2.6Z", [
      0,
      up ? -3 : 3,
      9,
    ]) +
      group(
        line("M0 0V-7", INK, 5.4) +
          line("M0 0V-7", GUNMETAL.edge, 2.6) +
          plate(k, `${name}h`, "M-4.4 -5.4H4.4V-11H-4.4Z", GUNMETAL, {
            span: [-4, -11, 4, -6],
            rim: 0.9,
          }),
        up ? "scale(1)" : "scale(1 -1)",
      ),
    `translate(${x} 0)`,
  );
const switches = (k: Kit) =>
  plate(
    k,
    "panel",
    "M-15 -11Q-15 -14 -12 -14H12Q15 -14 15 -11V11Q15 14 12 14H-12Q-15 14 -15 11Z",
    GUNMETAL,
    { span: [-14, -13, 14, 13], rim: 1.3 },
  ) +
  lever(k, "on", -6.6, true) +
  lever(k, "off", 6.6, false);
/** On its back: a transformer, its cooling fins and its two coils. */
export const transformer: Piece = (k) =>
  plate(
    k,
    "tank",
    "M80 124Q80 120 84 120H116Q120 120 120 124V152Q120 156 116 156H84Q80 156 80 152Z",
    GUNMETAL,
    {
      span: [82, 122, 118, 154],
      rim: 1.5,
      inner: [88, 94, 100, 106, 112]
        .map(
          (x) =>
            line(`M${x} 128V149`, GUNMETAL.deep, 4) +
            line(`M${x - 0.8} 128V149`, GUNMETAL.light, 1.2, 0.8),
        )
        .join(""),
    },
  ) +
  flat("M97.4 131H102.6V146H97.4Z", INK) +
  opening(k, "core", GUNMETAL, "M98.6 132.4H101.4V144.6H98.6Z", [100, 138, 9]);
/** The skirt's rear plate, from under the transformer: its earth, still live. */
export const REAR_PLATE = flapOverTail({
  top: 152,
  foot: 163,
  wide: [16.4, 19.6],
  cut: "point",
  fill: (k) => steelFill(k, "rear", GUNMETAL, [82, 150, 118, 168]),
  worn: (_, _on, edge) =>
    line(edge, GUNMETAL.deep, 5.4, 0.7) +
    line(edge, GUNMETAL.edge, 2.4, 0.75) +
    rune(GUNMETAL, "M93 160.4H107M95.6 163.4H104.4M98.4 166.2H101.6", 1.1),
  // Its foot only: the collar lies over the top of it.
  tuckedUnder: (k) => cutWhole(k, transformer(k), "M60 142H140V180H60Z"),
});
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: GUNMETAL, quilt: RUBBER }, view, {
      breast: BOX,
      emblem: (k, side) =>
        side
          ? group(
              switches(k),
              "translate(84 136) matrix(1 .07 0 1 0 0) scale(.62 .92)",
            )
          : group(switches(k), "translate(100 138) scale(1.02)") +
            rivets(GUNMETAL, [
              [78, 122],
              [122, 122],
            ]),
    });

/** Pauldrons, from Stage II: a round cap with an insulator standing on it. */
const pauldron = (
  k: Kit,
  name: string,
  stage: number,
  stood = `translate(134 114) rotate(24) scale(${stage < 3 ? 0.92 : 1.1})`,
) =>
  insulator(k, `${name}i`, stood, stage < 3 ? 1 : 2) +
  plate(
    k,
    `${name}b`,
    "M113 122Q130 116 145 128Q147 137 142.6 144Q128 142 119.6 135Q113.6 129 113 122Z",
    GUNMETAL,
    { span: [114, 118, 144, 140], rim: 1.3 },
  ) +
  plate(
    k,
    `${name}a`,
    "M109 119Q119 105.6 135 109.6Q149 114 150 129Q132 119.6 112 125Z",
    GUNMETAL,
    { span: [112, 107, 147, 128], rim: 1.5 },
  ) +
  rivets(
    GUNMETAL,
    [
      [118, 118],
      [143, 122.6],
    ],
    1.4,
  );
export const pauldrons =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    stage < 2
      ? ""
      : dir === "left"
        ? group(
            // Clear of the jaw: leaned back, and shorter.
            pauldron(k, "pn", stage, "translate(143 119) rotate(56) scale(.8)"),
            "translate(108 125) scale(.76 .94) translate(-130 -121)",
          )
        : pauldron(k, "pr", stage) + mirrored(pauldron(k, "pl", stage));
