import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { HELD_OUT } from "../../paw-out";
import { darumaDoll } from "../../props/daruma-doll";
import { writingBrush } from "../../props/scholar-tools";
import type { SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { CREAM, INK, PAW, RED } from "./cloth";

/**
 * Padded sleeves turned back at the wrist, both held out by the round of the
 * coat: a small daruma in one paw and the brush in the other. It has just
 * painted the first eye, and made a wish.
 */
const SLEEVE: SleeveCut = {
  fabric: RED,
  ink: INK,
  ease: [3.4, 5, 5.4],
  cuff: { fabric: CREAM, share: 0.2, line: CREAM.deep },
  bow: 2,
  crush: 0.9,
};
const sleeves = pairOfSleeves(SLEEVE, {
  front: HELD_OUT.front,
  near: endingAt(ARM_POSES.wombolder.side, 0.6),
  far: HELD_OUT.side,
});
/** The doll stands on the open palm. */
const DOLL: Record<"down" | "left", OnPalm> = {
  down: { palm: [50, 153], wrist: [61, 139] },
  left: { palm: [51, 153], wrist: [63, 139] },
};
/** From the middle of the doll down to where it stands. */
const DOLL_TALL = 13;
const doll = (view: TailorView): TailoredLayers =>
  onOpenPalm(view, DOLL, { ...PAW, size: 1.1 }, (k, [x, y]) =>
    slungProp(
      "daruma",
      darumaDoll(k, {
        at: [x, y - DOLL_TALL],
        ink: INK,
        away: view.dir === "up",
      }),
    ),
  );

/** From the paw to the tip of the brush, and to the end of its handle. */
const TO_TIP = 41,
  TO_END = 13;
const brushIn = ([x, y]: Pt, lean: number) => {
  const a = (lean * Math.PI) / 180,
    along = (by: number): Pt => [
      +(x + Math.sin(a) * by).toFixed(1),
      +(y - Math.cos(a) * by).toFixed(1),
    ];
  return (k: Kit) =>
    slungProp("brush", writingBrush(k, along(-TO_END), along(TO_TIP)));
};
interface Brush {
  at: Pt;
  lean: number;
  wrist: Pt;
}
/** From the front, on the viewer's right. A raised arm is drawn hanging. */
const BRUSH: Record<TailorView["arms"], Brush> = {
  rest: { at: [147, 153], lean: 18, wrist: [139, 140] },
  raised: { at: [118, 152], lean: 96, wrist: [118, 137] },
};
/** In profile it points at the eye it has painted, and ahead in a strike. */
const NEAR_BRUSH: Record<TailorView["arms"], Brush> = {
  rest: { at: [96, 156], lean: -46, wrist: [101, 138] },
  raised: { at: [94, 156], lean: -140, wrist: [97, 141] },
};
const brush = ({ dir, arms }: TailorView): TailoredLayers => {
  const { at, lean, wrist } = (dir === "left" ? NEAR_BRUSH : BRUSH)[arms],
    [arm, way] =
      dir === "up" ? (["armL", -1] as const) : (["armR", 1] as const),
    side = ([x, y]: Pt): Pt => [way > 0 ? x : 200 - x, y];
  return {
    [arm]: closedOn(
      { dir, arm },
      {
        ...PAW,
        at: side(at),
        lean: lean * way,
        wrist: side(wrist),
        size: arms === "raised" ? 1.35 : 1.05,
      },
      brushIn(side(at), lean * way),
    ),
  };
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), { ...doll(view), ...brush(view) });
