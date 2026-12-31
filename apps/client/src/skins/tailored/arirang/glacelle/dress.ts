import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fold, headShade } from "../../folds";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { slungProp } from "../../../modern-designs";
import { chima } from "../chima";
import { goreum, jeogori } from "../jeogori";
import { luckyPouch } from "../props/lucky-pouch";
import { CREAM, GOLD, INK, PINK, RED, SHADE, STRIPES } from "./cloth";

/**
 * What a child wears for the new year (Seollal): a short jacket with sleeves
 * of colored stripes, a full pink skirt, and a lucky pouch hung at the waist.
 */
const jacket = jeogori({
  cloth: CREAM,
  collar: RED,
  ink: INK,
  shade: SHADE,
  foot: 137,
});
const TIED = {
  down: { at: [89.4, 133], loop: 0.9 },
  left: { at: [80, 133], loop: 0.7 },
  right: { at: [95.8, 133], loop: -0.6 },
} as const;
const POUCH: Record<
  RedesignView,
  { at: readonly [number, number]; size: number } | null
> = {
  down: { at: [113, 151], size: 0.86 },
  left: { at: [103, 151], size: 0.86 },
  up: null,
};
export const dress = (view: TailorView) => (k: Kit) => {
  const { dir, facing } = view,
    tied = facing === "up" ? undefined : TIED[facing],
    pouch = POUCH[dir];
  return (
    chima(k, dir, { cloth: PINK, from: 126, foot: 160, gold: GOLD }) +
    (pouch
      ? slungProp(
          "pouch",
          luckyPouch(k, {
            at: [...pouch.at],
            size: pouch.size,
            cloth: RED,
            gold: GOLD,
          }),
        )
      : "") +
    jacket(view)(k) +
    (tied ? goreum(k, [...tied.at], tied.loop, RED, 22) : "")
  );
};

/** A round-bellied sleeve on the viewer's right, open at its end for the fin. */
const SLEEVE =
    "M118.6 116.4Q130 109.6 144 107Q150.6 119 151.6 133.6Q151 143 144 148.4Q132 151 121 139Z",
  MOUTH = "M144 107Q150.6 119 151.6 133.6";
/** Its stripes run round the arm, side by side from its end to the shoulder. */
const stripes = () =>
  STRIPES.map((color, i) => {
    const x = 147 - i * 5.4,
      run = (dx: number) =>
        `M${(x + dx).toFixed(1)} 102Q${(x + dx + 6.4).toFixed(1)} 120 ${(x + dx + 6.4 - i * 0.5).toFixed(1)} 154`;
    return line(run(0), color, 5.8) + line(run(2.7), INK, 0.7, 0.35);
  }).join("");
const sleeve: Piece = (k) =>
  k.form(
    SLEEVE,
    CREAM.base,
    stripes() +
      flat(
        "M116 142Q134 154 154 130V156H116Z",
        k.linear(
          "belly",
          [134, 132, 136, 152],
          [
            [0, "#5a2a4a", 0],
            [1, "#5a2a4a", 0.5],
          ],
        ),
      ) +
      line("M122 118Q132 112.4 142 110.4", "#ffffff", 3, 0.45) +
      fold(
        k,
        "sf",
        [
          [128, 118],
          [133, 130],
          [132, 146],
        ],
        5,
        PINK,
        { depth: 0.4 },
      ) +
      line(MOUTH, "#ffffff", 4.6) +
      headShade(k, CREAM, SHADE),
  );
/** What the sleeve leaves of its fin: all past its mouth. */
const PAST_MOUTH = "M142 60L260 60L260 210L142 210Z";
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
export const sleeves = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => group(sleeve(k), FIN.near) },
        armL: { over: (k) => group(sleeve(k), FIN.far) },
      }
    : {
        armR: { keep: PAST_MOUTH, over: sleeve },
        armL: {
          keep: "M58 60L-60 60L-60 210L58 210Z",
          over: (k) => mirrored(sleeve(k)),
        },
      };
