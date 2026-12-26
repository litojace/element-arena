import type { RedesignView } from "../../../../champion-redesign/registry";
import { openShoulders, plainCloth } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { buttons, placket, standCollar } from "../../five-panel";
import { fading, fold, headShade, hem, seam } from "../../folds";
import type { Kit } from "../../types";
import type { Pt } from "../../../../champion-redesign/kit";
import { GOLD, INK, RED, SHADE, WHITE } from "./cloth";
import { maiBranch } from "./mai-branch";

/**
 * The áo tấc, the robe for ceremonies and for Tết: five straight panels to the
 * feet, a low stand collar, buttoned down the wearer's right, its sleeves as
 * long as the robe (sleeves.ts). It is cut for a loaf of a body.
 */
export const ROBE: Record<"front" | "side", string> = {
  front:
    "M72 111L128 111Q140 122 146.6 138Q152 154 154.6 168Q127 173 100 173Q73 173 45.4 168Q48 154 53.4 138Q60 122 72 111Z",
  side: "M84 111H121Q140 122 149 136Q155.4 152 158 168Q133 172.8 110 172.8Q86 172.8 61.4 168Q62.4 154 64.6 142Q71 123 84 111Z",
};
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [168, 45.4, 154.6, 5],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [168, 61.4, 158, 4.8],
  ]),
};
type Folds = readonly (readonly [readonly Pt[], number, number])[];
const FOLDS: Record<RedesignView, Folds> = {
  down: [
    [
      [
        [70, 150],
        [68, 160],
        [66, 175],
      ],
      8,
      0.6,
    ],
    [
      [
        [130, 150],
        [132, 160],
        [135, 175],
      ],
      8,
      0.65,
    ],
  ],
  left: [
    [
      [
        [92, 150],
        [90, 160],
        [88, 175],
      ],
      8,
      0.55,
    ],
    [
      [
        [126, 128],
        [124, 150],
        [122, 175],
      ],
      8,
      0.6,
    ],
  ],
  up: [
    [
      [
        [66, 134],
        [62, 152],
        [59, 175],
      ],
      9,
      0.65,
    ],
    [
      [
        [131, 134],
        [136, 152],
        [140, 175],
      ],
      9,
      0.7,
    ],
  ],
};
/** Where the arms leave it, under the jaw. */
const SHOULDERS: readonly Pt[] = [
  [79, 122],
  [121, 122],
];
/** Its plain red there, on robe and sleeve alike, so the two are one cloth. */
export const shoulderRed = (k: Kit) =>
  SHOULDERS.map((at, i) => plainCloth(k, `shoulder${i}`, RED, at)).join("");

const cloth = (k: Kit, dir: RedesignView, sewnOn: string) => {
  const view = dir === "left" ? "side" : "front",
    cut = ROBE[view],
    on = ROUND[view];
  const { outline, ends } =
    view === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "robe", RED, [48, 128, 152, 152]),
      FOLDS[dir]
        .map(([points, width, depth], i) =>
          fold(k, `robe${i}`, points, width, RED, { depth }),
        )
        .join("") +
        (dir === "up" ? seam(on.down(0, 110, 173), RED, 1.4) : "") +
        (dir === "down" ? shoulderRed(k) : "") +
        fading(k, "far", on.down(0.99, 120, 172), 14, RED.deep, 0.55, true) +
        maiBranch(dir) +
        hem(on.level(167.2), RED, GOLD.base, GOLD.light, 1.7) +
        sewnOn +
        headShade(k, RED, SHADE),
      { outline },
    ) + ends
  );
};
const CLOSED = { metal: GOLD.base, ink: INK, shade: RED.deep };
export const robe: Record<RedesignView, (k: Kit) => string> = {
  down: (k) =>
    cloth(k, "down", placket(RED)) +
    standCollar(k, RED, WHITE, false) +
    buttons("down", CLOSED),
  left: (k) => cloth(k, "left", "") + standCollar(k, RED, WHITE, true),
  up: (k) => cloth(k, "up", ""),
};
