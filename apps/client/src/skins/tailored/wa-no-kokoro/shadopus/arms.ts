import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import { slungProp } from "../../../modern-designs";
import { heldUp } from "../../../free-paw";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { secretScroll, throwingStar } from "../../props/shinobi-tools";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type {
  Kit,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../../types";
import { DUSK, INK, STEEL, VIOLET } from "./cloth";

/**
 * Narrow sleeves bound at their ends, so that nothing catches; past them its
 * arms are bare, or no suckers would show. One keeps a throwing star on them,
 * the other is curled round a scroll.
 */
const SLEEVE: SleeveCut = {
  fabric: DUSK,
  ink: INK,
  ease: [2.4, 2.6, 1.8],
  cuff: { fabric: VIOLET, share: 0.3, line: VIOLET.light },
  crush: 0.6,
};
const LONG = 0.46;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH),
  NEAR = onArm(NEAR_REACH),
  FAR = onArm(FAR_REACH);
type Spot = readonly [x: number, y: number];
const star = (at: Spot) => (k: Kit) =>
  slungProp("star", throwingStar(k, { at, turn: 18, size: 1.05 }, INK, STEEL));
const scroll = (at: Spot, turn: number) => (k: Kit) =>
  heldUp(
    slungProp("scroll", secretScroll(k, { at, turn, ink: INK, cover: VIOLET })),
  );
/** The sleeve, and on the bare tip past it the star. */
const withStar = (worn: TailoredLayer, at: Spot): TailoredLayer => ({
  ...worn,
  over: (k) => (worn.over?.(k) ?? "") + star(at)(k),
});
export const arms = ({ dir }: TailorView): TailoredLayers => {
  if (dir === "left")
    return {
      armR: withStar(sleeved("near", NEAR, SLEEVE, "across"), [76, 137]),
      armL: {
        ...sleeved("far", FAR, SLEEVE, "under"),
        under: scroll([56, 133], -80),
      },
    };
  const r = sleeved("r", FRONT, SLEEVE, "under"),
    l = sleeved("l", otherArm(FRONT), SLEEVE, "under");
  return dir === "up"
    ? {
        armR: { ...r, under: scroll([155, 123], 70) },
        armL: withStar(l, [48, 124]),
      }
    : {
        armR: withStar(r, [152, 124]),
        armL: { ...l, under: scroll([45, 123], -70) },
      };
};
