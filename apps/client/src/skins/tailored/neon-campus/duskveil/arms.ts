import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { leanOf, stood, type HeldStick } from "../../alma-mexicana/held";
import { closedOn, type HandOf } from "../../closed-paw";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import {
  WRAITH_CUFF,
  farWraithSleeve,
  wraithSleeves,
  type WraithSleeve,
} from "../../wraith";
import { FUR, GOLD, INK, MASK, PLUM } from "./cloth";
import { softLight } from "../props/soft-light";

const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
    clothFill(k, "sleeve", PLUM, [114, 120, 150, 156]),
    line(
      "M124 128Q134 138 137 152M116 126Q124 136 128 150",
      PLUM.deep,
      2,
      0.6,
    ) + headShade(k, PLUM, [114, 132]),
    { outline: cut.allRound },
  ) +
  k.form(
    WRAITH_CUFF,
    GOLD.mid,
    line("M126 156Q141 160 153 152.6", GOLD.deep, 2.4) +
      line("M127 150Q140 154.6 151 147.6", GOLD.lit, 1.2),
  );

/** Comedy's mask on its stick. */
const mask = (k: Kit, long: number) =>
  softLight(k, [0, -long - 4, 25], "#fff0b4") +
  line(`M0 0V${-long}`, INK, 5.4) +
  line(`M0 0V${-long}`, GOLD.mid, 3) +
  line(`M-.8 -1V${-long}`, GOLD.lit, 0.9) +
  group(
    k.form(
      "M-14.6 -12Q0 -17.6 14.6 -12Q17 2 9.6 11.4Q0 20 -9.6 11.4Q-17 2 -14.6 -12Z",
      k.linear(
        "mask",
        [-12, -14, 12, 16],
        [
          [0, MASK.lit],
          [0.5, MASK.mid],
          [1, MASK.deep],
        ],
      ),
      flat(
        "M-10.6 -3Q-6.6 -8.6 -2.4 -3Q-6.6 -5.4 -10.6 -3ZM10.6 -3Q6.6 -8.6 2.4 -3Q6.6 -5.4 10.6 -3Z",
        INK,
      ) +
        flat("M-9 3Q0 7 9 3Q7 13.4 0 13.8Q-7 13.4 -9 3Z", INK) +
        flat(
          "M-4.6 11Q0 8.4 4.6 11Q2.6 13.4 0 13.6Q-2.6 13.4 -4.6 11Z",
          "#ff7d86",
        ) +
        flat(
          "M-14 0Q-10 -1.4 -8.6 2Q-11 4.6 -13.6 4ZM14 0Q10 -1.4 8.6 2Q11 4.6 13.6 4Z",
          "#ff9d94",
          0.8,
        ) +
        line(
          "M-10 -9Q-7 -11.6 -3.6 -10.4M10 -9Q7 -11.6 3.6 -10.4",
          GOLD.mid,
          1.8,
        ),
    ),
    `translate(0 ${-long - 4})`,
  );
/** Its back, as the hand turned from us shows it. */
const maskBehind = (k: Kit, long: number) =>
  softLight(k, [0, -long - 4, 25], "#fff0b4") +
  line(`M0 0V${-long - 10}`, INK, 5.4) +
  k.form(
    `M-14.6 ${-long - 16}Q0 ${-long - 21.6} 14.6 ${-long - 16}Q17 ${-long - 2} 9.6 ${-long + 7.4}Q0 ${-long + 16} -9.6 ${-long + 7.4}Q-17 ${-long - 2} -14.6 ${-long - 16}Z`,
    MASK.deep,
    flat(
      `M-10.6 ${-long - 7}Q-6.6 ${-long - 12.6} -2.4 ${-long - 7}Q-6.6 ${-long - 9.4} -10.6 ${-long - 7}ZM10.6 ${-long - 7}Q6.6 ${-long - 12.6} 2.4 ${-long - 7}Q6.6 ${-long - 9.4} 10.6 ${-long - 7}ZM-9 ${-long - 1}Q0 ${-long + 3} 9 ${-long - 1}Q7 ${-long + 9.4} 0 ${-long + 9.8}Q-7 ${-long + 9.4} -9 ${-long - 1}Z`,
      INK,
    ),
  ) +
  line(`M0 0V${-long - 6}`, GOLD.mid, 3);

const FRONT: HeldStick = {
    foot: [57, 172],
    top: [37, 134],
    at: [51.6, 161],
    wrist: [60, 152],
  },
  FAR: HeldStick = {
    foot: [62, 172],
    top: [42, 134],
    at: [56.6, 161],
    wrist: [66, 152],
  };
const over = ([x, y]: Pt): Pt => [200 - x, y];
const BEHIND: HeldStick = {
  foot: over(FRONT.foot),
  top: over(FRONT.top),
  at: over(FRONT.at),
  wrist: over(FRONT.wrist),
};
/** The hand on the mask's stick, out from under a sleeve that hangs over it. */
const holdingMask = (
  whose: HandOf,
  stick: HeldStick,
  cloth?: Piece,
): { keep: string; over: Piece } => {
  const held = closedOn(
    whose,
    {
      fur: FUR,
      at: stick.at,
      wrist: stick.wrist,
      lean: leanOf(stick),
    },
    (k) =>
      heldUp(
        slungProp(
          "comedy-mask",
          stood(stick, (long) =>
            (whose.dir === "up" ? maskBehind : mask)(k, long),
          ),
        ),
      ),
  );
  return {
    keep: "",
    over: (k) =>
      (held.under?.(k) ?? "") + (cloth?.(k) ?? "") + (held.over?.(k) ?? ""),
  };
};
/** Of its other arm only the hand stays, on its own crook. */
const HAND = {
  near: "M40 146H122V200H40Z",
  right: "M100 146H180V200H100Z",
  left: "M100 146H20V200H100Z",
};
export const arms = (view: TailorView): TailoredLayers => {
  const { armL, armR } = wraithSleeves(view, sleeve, INK);
  if (view.dir === "left") return { armR: { ...armR, keep: HAND.near } };
  return view.dir === "up"
    ? {
        armL: { ...armL, keep: HAND.left },
        armR: holdingMask({ dir: "up", arm: "armR" }, BEHIND, armR?.over),
      }
    : {
        armR: { ...armR, keep: HAND.right },
        armL: holdingMask({ dir: "down", arm: "armL" }, FRONT, armL?.over),
      };
};
/** In profile the far sleeve shows past its front, under the robe. */
export const farArm: Piece = holdingMask(
  { dir: "left", arm: "armL" },
  FAR,
  farWraithSleeve(sleeve),
).over;
