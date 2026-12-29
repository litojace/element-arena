import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { pyrandaSweat } from "../../../pyranda-sweat";
import { foldedSleeves } from "../../folded-sleeves";
import { taiyaki } from "../../props/taiyaki";
import type { TailoredCostume, TailoredLayers } from "../../types";
import { INK, RED, SEA, SHADE, SPAN, STRAW, STRIPE, WHITE } from "./cloth";
import { headCloth } from "./head-cloth";
import { shopDress } from "./shop-dress";

/** Wide sleeves tied up to the elbow. */
const sleeves = foldedSleeves({
  cut: {
    fabric: STRAW,
    ink: INK,
    ease: [2.6, 3.4, 4.6],
    cuff: { fabric: STRAW, share: 0.18, line: RED.base },
    worn: (spots) =>
      line(
        [-0.5, 0, 0.5]
          .map((across) =>
            smooth(
              spots.map(({ x, y, half, dx, dy }): Pt => [
                x - dy * half * across,
                y + dx * half * across,
              ]),
              false,
            ),
          )
          .join(""),
        STRIPE,
        1.2,
        0.75,
      ),
  },
  wrist: 0.5,
  span: SPAN,
  shade: SHADE,
});
const CAKE = {
  down: { at: [97, 138], turn: -10, size: 0.98 },
  left: { at: [74, 137], turn: -14, size: 0.94 },
} as const;
/**
 * Its bead of worry is a little cake too (pyranda-sweat.ts): once more on the
 * towel, which would hide it.
 */
const WORRY_AT: Record<"down" | "left", Pt> = {
  down: [135, 76],
  left: [119, 78],
};
const worry = (dir: "down" | "left") => {
  const [x, y] = WORRY_AT[dir];
  return pyrandaSweat(
    x,
    y,
    // Its glow is left out: on the towel it would show as a disc.
    {
      light: STRAW.light,
      mid: SEA.base,
      dark: INK,
      glow: "none",
      accent: WHITE,
    },
    "pyranda-wa-no-kokoro",
  );
};
/** The cake is hugged by the paw that does not strike; from behind it is out of sight. */
const cake = (dir: RedesignView): TailoredLayers => {
  if (dir === "up") return {};
  return {
    armR: {
      under: (k) =>
        heldUp(
          slungProp(
            "taiyaki",
            taiyaki(k, { ...CAKE[dir], ink: INK, stripe: RED.base }),
          ),
        ),
    },
  };
};
/**
 * Pyranda "Taiyaki": the keeper of a festival stall, a wave-print towel knotted
 * on its brow and an indigo apron, hugging a cake straight from the iron.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [169, 171] },
  headdress: true,
  heldOff: true,
  ownRight: true,
  dress: (view) => {
    const worn = sleeves(view),
      held = cake(view.dir).armR;
    return {
      ...worn,
      armR: {
        ...worn.armR,
        under: (k) => (held?.under?.(k) ?? "") + (worn.armR?.under?.(k) ?? ""),
      },
      body: { over: shopDress(view) },
      head: {
        over: headCloth(view.dir),
        leftSide: () => (view.dir === "up" ? "" : worry(view.dir)),
      },
    };
  },
};
