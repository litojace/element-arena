import {
  line,
  mirrored,
  mirroredPath,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { pairOfSleeves, type SleevedArm } from "../../pair-of-sleeves";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { TailoredLayer, TailoredLayers, TailorView } from "../../types";
import { CREAM, GOWN_SPAN, INK, SHADE } from "./cloth";

/** Long and narrow, as the gown's are, the end turned up once. */
const NARROW: SleeveCut = {
  fabric: CREAM,
  ink: INK,
  ease: [2.4, 2, 2.6],
  cuff: { fabric: CREAM, share: 0.13, line: CREAM.light },
};
/** Its paws rest folded on the belly round a chestnut (pyranda.ts, HUG). */
const folded = (spine: Spine): SleevedArm => ({ spine, wrist: 0.7 });
const FOLDED = {
  front: folded([
    [118.6, 118, 6.6],
    [126.4, 126, 7],
    [127, 137, 7],
    [119, 145, 6.6],
    [110, 147.4, 5.6],
  ]),
  near: folded([
    [105.6, 116, 6.6],
    [103.4, 127, 7.4],
    [98.6, 138, 7.4],
    [89, 145, 6.8],
    [80, 147.4, 5.6],
  ]),
};
const pair = pairOfSleeves(NARROW, FOLDED);
/**
 * The shoulder of a folded arm from the front, on the viewer's right: past the
 * gown's own side the sleeve comes out of cloth that goes with the arm, under
 * one line from the head down.
 */
const SHOULDER = {
  cloth:
    "M112 107Q129 111 134.6 121Q137.4 130 136 140L121 140Q121 122 112 107Z",
  line: [
    [124.8, 111.6],
    [130.6, 116.4],
    [135, 122.8],
    [136.8, 130],
  ] as readonly Pt[],
};
const MIRRORED_CLOTH = mirroredPath(SHOULDER.cloth);
/** That arm's layer, or the other's, whose cloth and light stay put. */
const onBelly = (name: string, arm: SleevedArm, way: 1 | -1): TailoredLayer => {
  const { keep, over } = sleeved(name, arm, NARROW, "across");
  const placed = (art: string) => (way === 1 ? art : mirrored(art));
  return {
    keep,
    under: (k) =>
      k.form(
        way === 1 ? SHOULDER.cloth : MIRRORED_CLOTH,
        clothFill(k, "gown", CREAM, GOWN_SPAN),
        headShade(k, CREAM, SHADE),
        { outline: "" },
      ),
    over: (k) =>
      over!(k) + placed(line(smooth(SHOULDER.line, false), INK, 2.1)),
  };
};
export const sleeves = (view: TailorView): TailoredLayers => {
  if (view.dir !== "down" || view.arms === "raised") return pair(view);
  // From the front the folded arms lie over the gown, not beside it.
  return {
    armR: onBelly("r", FOLDED.front, 1),
    armL: onBelly("l", otherArm(FOLDED.front), -1),
  };
};
