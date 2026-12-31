import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { harness, tassets, type BreastCut } from "../../armor/harness";
import { plate, rivets, rune, steelFill } from "../../armor/steel";
import type { Kit, Piece, TailorView } from "../../types";
import { flapOverTail } from "../../over-tail/flap";
import { liftedSeated } from "../../../drape";
import { keys } from "./ghost";
import { cape } from "./gate";
import { keyhole } from "./helm";
import { INK, IRON, QUILT } from "./iron";

/** A breastplate like a cell's door: flat, banded, with the lock in it. */
const DOOR: BreastCut = {
  front:
    "M79 112Q100 121 121 112L124 121Q130 128 130.6 138Q130.6 145 127 150Q114 156 100 156Q86 156 73 150Q69.4 145 69.4 138Q70 128 76 121Z",
  side: "M80 113Q98 121 113 113Q115 124 113.6 134Q113 144 116 151.6Q104 156 92 155Q78 153.6 72 147Q68.6 137 72 126Q75 118 80 113Z",
  sideBack:
    "M109 112Q121 114 126.4 127Q130.6 138 129 147.6Q121 151.6 111 151.4Q107 132 109 112Z",
};
/** Art units its keys come up as it sits: to the belt they hang from. */
const KEYS_UP = 8;
const band = (d: string) =>
  line(d, INK, 6) + line(d, IRON.base, 3.8) + line(d, IRON.light, 1, 0.8);
export const armor = (view: TailorView) => (k: Kit) =>
  harness(k, { steel: IRON, quilt: QUILT }, view, {
    breast: DOOR,
    emblem: (k, side) =>
      side
        ? band("M71 140Q90 148 114 146") +
          keyhole(k, "lock", "translate(82 133) scale(.9 1.3)")
        : band("M71 129Q100 137 129 129M71 146Q100 153 129 146") +
          rivets(IRON, [
            [79, 131],
            [121, 131],
          ]) +
          plate(
            k,
            "lockplate",
            "M100 122L112 128V143L100 151L88 143V128Z",
            IRON,
            { span: [89, 126, 111, 148], rim: 1.2 },
          ) +
          keyhole(k, "lock", "translate(100 135) scale(1.5)"),
    back: () =>
      rune(
        IRON,
        "M100 133V149M100 149H106M100 144H105M100 123A5 5 0 1 1 100 133A5 5 0 1 1 100 123Z",
        1.6,
      ),
    hung: (k, dir) =>
      tassets(k, IRON, dir) +
      liftedSeated(
        keys(
          view.stage,
          dir === "left"
            ? "translate(121 158)"
            : dir === "up"
              ? "translate(72 158)"
              : "translate(128 158)",
        ),
        KEYS_UP,
      ),
  }) + (view.dir === "up" && view.stage > 1 ? cape(k, "up") : "");

/** The skirt's rear plate: the cell door's hatch, barred, a light on behind it. */
export const REAR_PLATE = flapOverTail({
  top: 151,
  foot: 163.4,
  wide: [15, 19.4],
  cut: "point",
  fill: (k) => steelFill(k, "rear", IRON, [82, 150, 118, 168]),
  worn: (_, _on, edge) =>
    line(edge, IRON.deep, 5.4, 0.7) +
    line(edge, IRON.edge, 2.4, 0.75) +
    rune(IRON, "M94 157V163M100 157V165.4M106 157V163", 1.5),
  hungBy: () =>
    rivets(
      IRON,
      [
        [88, 155],
        [112, 155],
      ],
      1.5,
    ),
});

/** Pauldrons, from Stage II: little roofs, each with a spike on its ridge. */
const pauldron = (k: Kit, name: string, stage: number) =>
  (stage < 3
    ? ""
    : plate(k, `${name}s`, "M128 112L141 88L139 116Z", IRON, {
        span: [128, 94, 141, 114],
        rim: 1.1,
      })) +
  plate(
    k,
    `${name}b`,
    "M112 121Q130 115 146 127Q147 136 142 143Q128 141 119 134Q113 128 112 121Z",
    IRON,
    { span: [114, 118, 144, 140], rim: 1.3 },
  ) +
  plate(
    k,
    `${name}a`,
    "M108 117Q121 104 137 109L153 124L147 129Q130 117 111 123Z",
    IRON,
    { span: [110, 106, 148, 126], rim: 1.4 },
  ) +
  rune(IRON, "M119 126Q130 124.6 139 132", 1.1) +
  rivets(
    IRON,
    [
      [117, 116.6],
      [142, 121],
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
            pauldron(k, "pn", 2),
            "translate(108 124) scale(.8 .96) translate(-129 -120)",
          )
        : pauldron(k, "pr", stage) + mirrored(pauldron(k, "pl", stage));
