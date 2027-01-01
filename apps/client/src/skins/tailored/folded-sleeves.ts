import {
  line,
  mirrored,
  mirroredPath,
  smooth,
  type Pt,
} from "../../champion-redesign/kit";
import type { Spine } from "../../champion-redesign/plush/materials";
import { clothFill } from "./fabric";
import { PYRANDA_ARMS } from "./folded-arms";
import { headShade } from "./folds";
import { pairOfSleeves, type SleevedArm } from "./pair-of-sleeves";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "./sleeve";
import type { TailoredLayer, TailoredLayers, TailorView } from "./types";

/**
 * Sleeves for paws that rest folded on the belly, round a thing they hug
 * (pyranda.ts, HUG).
 */
interface FoldedSleeves {
  cut: SleeveCut;
  /** How far down the arm they end. */
  wrist: number;
  /** From where to where the garment turns from the light, as on its body. */
  span: readonly [number, number, number, number];
  /** How far down the head shades it. */
  shade: readonly [number, number];
}
const FRONT: Spine = [
    [118.6, 118, 6.6],
    [126.4, 126, 7],
    [127, 137, 7],
    [119, 145, 6.6],
    [110, 147.4, 5.6],
  ],
  NEAR: Spine = [
    [105.6, 116, 6.6],
    [103.4, 127, 7.4],
    [98.6, 138, 7.4],
    [89, 145, 6.8],
    [80, 147.4, 5.6],
  ];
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
const onBelly = (
  name: string,
  arm: SleevedArm,
  way: 1 | -1,
  { cut, span, shade }: FoldedSleeves,
): TailoredLayer => {
  const { keep, over } = sleeved(name, arm, cut, "across");
  const placed = (art: string) => (way === 1 ? art : mirrored(art));
  return {
    keep,
    under: (k) =>
      k.form(
        way === 1 ? SHOULDER.cloth : MIRRORED_CLOTH,
        clothFill(k, "gown", cut.fabric, span),
        headShade(k, cut.fabric, shade),
        { outline: "" },
      ),
    over: (k) =>
      over!(k) + placed(line(smooth(SHOULDER.line, false), cut.ink, 2.1)),
  };
};
/** Raised, from the shoulders the body draws those arms from. */
const RAISED = {
  front: raisedArm(PYRANDA_ARMS.raised.front, 0, 1, 4),
  near: raisedArm(PYRANDA_ARMS.raised.side, 38),
};
export const foldedSleeves = (made: FoldedSleeves) => {
  const front = { spine: FRONT, wrist: made.wrist },
    pair = pairOfSleeves(made.cut, {
      front,
      near: { spine: NEAR, wrist: made.wrist },
      raised: RAISED,
      overTorso: true,
    });
  return (view: TailorView): TailoredLayers =>
    // From the front the folded arms lie over the gown, not beside it.
    view.dir !== "down" || view.arms === "raised"
      ? pair(view)
      : {
          armR: onBelly("r", front, 1, made),
          armL: onBelly("l", otherArm(front), -1, made),
        };
};
