import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { HELD_OUT, inPawOut } from "../../paw-out";
import { darumaDoll } from "../../props/daruma-doll";
import { writingBrush } from "../../props/scholar-tools";
import type { SleeveCut } from "../../sleeve";
import type {
  Kit,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../../types";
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
interface Held {
  doll: Pt;
  paw: Pt;
  wrist: Pt;
  back: 1 | -1;
}
const DOLL: Record<RedesignView, Held> = {
  down: { doll: [50, 138], paw: [53, 154], wrist: [61, 140], back: 1 },
  left: { doll: [51, 138], paw: [55, 154], wrist: [64, 140], back: 1 },
  up: { doll: [150, 138], paw: [147, 154], wrist: [139, 140], back: -1 },
};
const doll = (dir: RedesignView): TailoredLayers => {
  const { doll: at, paw, wrist, back } = DOLL[dir];
  return inPawOut(
    dir,
    { ...PAW, at: paw, lean: 0, back, wrist, size: 1.05 },
    (k) =>
      slungProp("daruma", darumaDoll(k, { at, ink: INK, away: dir === "up" })),
  );
};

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
/** From the front, on the viewer's right. A raised arm is drawn hanging. */
const BRUSH: Record<TailorView["arms"], { at: Pt; lean: number; wrist: Pt }> = {
  rest: { at: [147, 153], lean: 18, wrist: [139, 140] },
  raised: { at: [118, 152], lean: 96, wrist: [118, 137] },
};
const brush = ({ dir, arms }: TailorView): TailoredLayers => {
  // In profile it points at the eye it has painted.
  if (dir === "left") return { armR: { under: brushIn([97, 159], -46) } };
  const { at, lean, wrist } = BRUSH[arms],
    way = dir === "up" ? -1 : 1,
    side = ([x, y]: Pt): Pt => [way > 0 ? x : 200 - x, y];
  const paw: TailoredLayer = closedOn(
    {
      ...PAW,
      at: side(at),
      lean: lean * way,
      back: way > 0 ? -1 : 1,
      wrist: side(wrist),
      size: arms === "raised" ? 1.35 : 1.05,
    },
    brushIn(side(at), lean * way),
  );
  return dir === "up" ? { armL: paw } : { armR: paw };
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), { ...doll(view.dir), ...brush(view) });
