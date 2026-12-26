import { dot, line, smooth } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { headShade, seam } from "../../folds";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { BRASS, INK, LINING, SCARF, TWEED } from "./cloth";
import { deerstalker } from "./deerstalker";
import { magnifier } from "./magnifier";
import { windowCheck } from "./tweed";

const SLEEVE: SleeveCut = {
  fabric: TWEED,
  ink: INK,
  ease: [2.6, 3.2, 2.4],
  cuff: { fabric: LINING, share: 0.22, line: LINING.light },
  crush: 0.6,
};
const LONG = 0.46;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH);
/** Past the cuffs its arms are bare, or no suckers would show. */
const arms = (dir: RedesignView): TailoredLayers => {
  const held = { under: magnifier(dir) };
  if (dir === "left")
    return {
      armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
      armL: { ...sleeved("far", onArm(FAR_REACH), SLEEVE, "under"), ...held },
    };
  const r = sleeved("r", FRONT, SLEEVE, "under"),
    l = sleeved("l", otherArm(FRONT), SLEEVE, "under");
  return dir === "up"
    ? { armR: { ...r, ...held }, armL: l }
    : { armR: r, armL: { ...l, ...held } };
};
const button =
  dot(0, 0, 3, 3, INK) +
  dot(0, 0, 2.1, 2.1, BRASS.mid) +
  dot(-0.6, -0.7, 0.7, 0.7, BRASS.lit);
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: TWEED,
    ink: INK,
    woven: (_, on) => windowCheck(on, [140, 151], 110, 164),
    sewnOn: (_, on) =>
      dir === "up"
        ? seam(on.down(0, 130, 164), TWEED, 1.6)
        : seam(on.down(frontOf(dir), 116, 164), TWEED, 1.6) +
          [145, 153]
            .map((v) => sewn(button, on.spot(frontOf(dir) + 0.09, v)))
            .join(""),
  });
/** The coat's own cape, over the shoulders to the elbow. */
const CAPE: Record<RedesignView, { shape: string; hem: string }> = {
  down: {
    shape:
      "M84 105Q70 111 65 122Q62 130 61.4 136Q80 143.4 99 141.6L100 118L101 141.6Q120 143.4 138.6 136Q138 130 135 122Q130 111 116 105Z",
    hem: "M61.4 132.6Q80 140 98.8 138.2M101.2 138.2Q120 140 138.6 132.6",
  },
  left: {
    shape:
      "M87 105Q76 111 72 121Q69 129 68.6 135Q77 140 85 141L86 119L90 141.6Q114 144 136.4 135.6Q135.6 128 131 120Q126 110 113 105Z",
    hem: "M68.6 131.6Q77 136.6 85 137.6M89.6 138.2Q114 140.6 136.4 132.2",
  },
  up: {
    shape:
      "M84 105Q70 111 65 122Q62 130 61.4 136Q80 144 100 144Q120 144 138.6 136Q138 130 135 122Q130 111 116 105Z",
    hem: "M61.4 132.6Q80 140.6 100 140.6Q120 140.6 138.6 132.6",
  },
};
const cape = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    { shape, hem } = CAPE[dir];
  return k.form(
    shape,
    clothFill(k, "cape", TWEED, [66, 108, 136, 140]),
    windowCheck(on, [118, 129], 106, 150) +
      line(
        (dir === "up" ? [-0.66, -0.3, 0.3, 0.66] : [-0.66, 0.66])
          .map((u) => smooth(on.down(u, 120, 146), false))
          .join(""),
        TWEED.deep,
        2.6,
        0.5,
      ) +
      `<path d="${hem}" fill="none" stroke="${TWEED.light}" stroke-width="1.2" stroke-dasharray="2.4 1.6"/>` +
      headShade(k, TWEED, [112, 128]),
  );
};

/** Below the chin, in the views where an arm lies over the coat's front. */
const BELOW_CHIN: Partial<Record<RedesignView, string>> = {
  down: "M30 98Q58 116 76 121.4Q100 128 124 121.4Q142 116 170 98V190H30Z",
  left: "M20 104Q58 118 80 122.6Q100 128 122 121Q142 113 170 98V190H20Z",
};
const shoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir) + neckKerchief(k, dir, SCARF);

/**
 * Shadopus "Mystery Club Sleuth": a caped coat of checked tweed, a deerstalker
 * tied on top and one arm curled round the magnifying glass.
 */
export const SHADOPUS: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => {
    const chin = BELOW_CHIN[dir];
    return {
      ...arms(dir),
      body: { over: (k) => coat(k, dir) + shoulders(k, dir) },
      // Once more over the arms, which come out from under the cape.
      ...(chin && {
        scarf: { over: (k: Kit) => k.cut(shoulders(k, dir), chin) },
      }),
      flame: { keep: "", over: (k) => deerstalker(k, dir) },
    };
  },
};
