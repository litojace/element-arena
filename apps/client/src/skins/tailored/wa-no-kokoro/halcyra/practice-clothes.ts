import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { crossedFront } from "../../crossed-front";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam, stitches } from "../../folds";
import { hakama, type Hakama } from "../../hakama";
import type { Kit, TailorView } from "../../types";
import { BLACK, INDIGO, INK, SHADE, WHITE } from "./cloth";

/**
 * What an archer of kyūdō wears: a white jacket crossed left over right, a
 * pleated indigo hakama tied over it, and a chest guard that keeps the string
 * off the jacket.
 */
type Side = "front" | "side";
const CUT: Record<Side, string> = {
  front:
    "M84 106Q77 112 74.4 121Q71.6 132 72.4 146H127.6Q128.4 132 125.6 121Q123 112 116 106Z",
  side: "M86 106Q78 112 75 121.6Q71.6 132 72.4 146H129.6Q129.6 131 123.4 120.6Q120 112 113 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74.6, 125.4, 5],
    [143, 72.4, 127.6, 5.4],
    [168, 65, 135, 4],
  ]),
  side: drape([
    [108, 83, 117, 4],
    [121, 75, 123.4, 5],
    [143, 72.4, 129.4, 5.4],
    [168, 64.6, 136, 4],
  ]),
};
const HAKAMA_CUT: Record<Side, string> = {
  front:
    "M72.4 141Q100 149 127.6 141Q131 154 135.4 167Q118 173.4 100 173.4Q82 173.4 64.6 167Q69 154 72.4 141Z",
  side: "M72.4 141Q100 149 129.4 141Q133 154 136.4 167Q118 173.4 100 173.4Q82 173.4 64.2 167Q69 154 72.4 141Z",
};
/** Arrow feathers (yabane) in a row, a lighter indigo on the cloth. */
const yabane = (on: Drape) =>
  [159.4, 164.6]
    .map((v, row) =>
      Array.from({ length: 13 }, (_, i) => {
        const u = -0.9 + (i + row * 0.5) * 0.15,
          p = (du: number, dv: number) => {
            const { x, y } = on.spot(u + du, v + dv);
            return `${x.toFixed(1)} ${y.toFixed(1)}`;
          };
        return `M${p(-0.055, -2.4)}L${p(0, -0.6)}L${p(0, 3)}L${p(-0.055, 1.2)}Z`;
      }).join(""),
    )
    .map((d) => flat(d, INDIGO.light, 0.42))
    .join("");
const TROUSERS: Hakama = {
  cloth: INDIGO,
  ink: INK,
  cut: HAKAMA_CUT,
  on: ROUND,
  from: 143,
  to: 168,
  under: WHITE.base,
  worked: yabane,
};
const FOLDS: Record<
  RedesignView,
  readonly (readonly [readonly Pt[], number])[]
> = {
  down: [
    [
      [
        [84, 126],
        [84, 134],
        [80, 143],
      ],
      6,
    ],
  ],
  left: [
    [
      [
        [112, 124],
        [116, 133],
        [115, 143],
      ],
      7,
    ],
  ],
  up: [
    [
      [
        [84, 122],
        [87, 132],
        [84, 143],
      ],
      7,
    ],
    [
      [
        [116, 122],
        [113, 132],
        [116, 143],
      ],
      7,
    ],
  ],
};
const jacket = (k: Kit, facing: TailorView["facing"]) => {
  const dir = facing === "right" ? "left" : facing,
    side: Side = dir === "left" ? "side" : "front",
    on = ROUND[side];
  return k.form(
    CUT[side],
    clothFill(k, "gi", WHITE, [74, 120, 128, 140]),
    FOLDS[dir]
      .map(([run, wide], i) =>
        fold(k, `gi${i}`, run, wide, WHITE, { depth: 0.5 }),
      )
      .join("") +
      (facing === "up"
        ? seam(on.down(0, 112, 143), WHITE, 1.1)
        : crossedFront(k, facing, {
            neck: "#e7d9ee",
            shade: INK,
            band: {
              cloth: WHITE,
              on: WHITE,
              worked: (lineAt) => stitches(lineAt(0.24), WHITE.deep, 0.7, 1.8),
            },
          })) +
      fading(k, "gifar", on.down(0.99, 112, 146), 11, WHITE.deep, 0.45, true) +
      headShade(k, WHITE, SHADE),
    { outline: CUT[side].replace(/Z$/, "") },
  );
};
/**
 * The chest guard (muneate): over the side the string passes, the wearer's
 * left, on a strap from the other shoulder.
 */
const GUARD: Record<
  "down" | "left",
  { shape: string; strap: string; sewn: string }
> = {
  down: {
    shape:
      "M104 118.6Q113 114.6 121.6 119Q125.4 127 125.6 136.4Q115 141.6 104.4 137.4Q100.4 128 104 118.6Z",
    strap: "M105.6 119.6Q94 114 84 110M105 136Q88 139.6 72 136.6",
    sewn: "M105.8 120.4Q113 117 120.2 120.6Q123.4 127.4 123.6 134.8Q115 139 105.8 135.8Q102.6 128 105.8 120.4Z",
  },
  left: {
    shape:
      "M80 118Q90 114 101 118Q105.6 127 104.4 137Q92 141.6 79 137.4Q75.6 127 80 118Z",
    strap: "M99 118Q106 113 110 108M104 134Q118 136 130 132.6",
    sewn: "M81.8 119.8Q90.4 116.6 99.6 119.8Q103.4 127.4 102.6 135.4Q92 139.2 80.8 135.8Q78 127.4 81.8 119.8Z",
  },
};
const chestGuard = (k: Kit, dir: "down" | "left") => {
  const { shape, strap, sewn } = GUARD[dir];
  return (
    line(strap, INK, 4) +
    line(strap, BLACK.base, 2.2) +
    k.form(
      shape,
      clothFill(
        k,
        "guard",
        BLACK,
        dir === "left" ? [78, 118, 104, 138] : [102, 118, 126, 138],
      ),
      headShade(k, BLACK, SHADE) + stitches(sewn, BLACK.light, 0.9, 1.8),
    ) +
    // The strap's ring.
    path(
      dir === "left"
        ? "M97.4 118.6a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z"
        : "M103.6 120a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z",
      "#d9b15a",
      ' stroke-width="1.4"',
    )
  );
};
/** From behind, its two straps cross the jacket. */
const straps = () => {
  const d = smooth(
    [
      [80, 114],
      [101, 126],
      [126.6, 135],
    ],
    false,
  );
  return line(d, INK, 4) + line(d, BLACK.base, 2.2);
};
export const practiceClothes =
  ({ dir, facing }: TailorView) =>
  (k: Kit) =>
    jacket(k, facing) +
    (dir === "up" ? straps() : chestGuard(k, dir)) +
    hakama(k, dir, TROUSERS);
