import { dot, flat, line } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, SHIRT_HEM } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { neckOf } from "../../neon-campus/props/shirt-collar";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { hose } from "../props/hose";
import { BRASS } from "../props/metal";
import { COAT, INK, LINEN } from "./cloth";
import { lookoutDome } from "./lookout-dome";
import { heldWheel } from "./ships-wheel";

const SLEEVE: SleeveCut = {
  fabric: COAT,
  ink: INK,
  ease: [2.6, 3.2, 2.8],
  cuff: { fabric: LINEN, share: 0.2, line: BRASS.base },
  crush: 0.6,
};
const LONG = 0.46;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH);
/** Past the cuffs its arms are bare, or no suckers would show. */
const arms = (dir: RedesignView): TailoredLayers => {
  const held = { under: heldWheel(dir) };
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
  dot(0, 0, 3.2, 3.2, INK) +
  dot(0, 0, 2.3, 2.3, BRASS.base) +
  dot(-0.7, -0.8, 0.8, 0.8, BRASS.light);
/** Two rows of buttons down a frock coat's front, brass cord along its hem. */
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: COAT,
    ink: INK,
    backSeam: true,
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        line(on.level(155.4), BRASS.deep, 3.4) +
        line(on.level(155.4), BRASS.base, 2) +
        (dir === "up"
          ? [-0.24, 0.24].map((u) => sewn(button, on.spot(u, 143))).join("")
          : seam(on.down(c, 124, 164), COAT, 1.8) +
            [132, 140.4, 148.8]
              .flatMap((v) =>
                [-0.25, 0.25].map((u) => sewn(button, on.spot(c + u, v))),
              )
              .join(""))
      );
    },
  });
/** A high collar turned out in linen, a brass air valve at its throat. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M70 106Q100 118 130 106L132 118Q100 132 68 118Z",
      clothFill(k, "collar", COAT, [70, 108, 130, 124]),
      line("M69 116Q100 129 131 116", BRASS.base, 1.8),
    );
  const x = neckOf(dir),
    far = dir === "left" ? 0.6 : 1;
  const side = (way: 1 | -1) => {
    const s = way * (way < 0 ? far : 1),
      at = (dx: number, y: number) => `${(x + s * dx).toFixed(1)} ${y}`;
    return k.form(
      `M${at(0, 124)}L${at(12, 106)}L${at(31, 106)}Q${at(33, 116)} ${at(27, 121)}L${at(16, 131)}Q${at(6, 130)} ${at(0, 124)}Z`,
      clothFill(k, way < 0 ? "lapl" : "lapr", COAT, [x - 28, 108, x + 30, 130]),
      line(
        `M${at(1, 124.6)}Q${at(7, 128.4)} ${at(15.4, 129)}L${at(26, 119.6)}`,
        BRASS.base,
        1.6,
      ),
    );
  };
  return (
    flat(`M${x - 13} 104H${x + 13}L${x} 126Z`, LINEN.base) +
    side(-1) +
    side(1) +
    dot(x, 123, 6, 6, INK) +
    dot(x, 123, 4.6, 4.6, BRASS.base) +
    line(`M${x - 2.6} 123H${x + 2.6}M${x} 120.4V125.6`, INK, 1.5)
  );
};
const HOSE: Record<"down" | "left", string> = {
  down: "M104 125Q121 128 124 150",
  left: "M88 126Q104 130 104 152",
};
const shoulders = (k: Kit, dir: RedesignView) =>
  (dir === "up" ? "" : hose(HOSE[dir], BRASS, INK, 4)) + collar(k, dir);

/**
 * Shadopus "Nautilus Captain": master of the boat, in a frock coat with brass
 * buttons, the lookout's glass dome for a hat and the ship's wheel in its arm.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: SHIRT_HEM },
  heldOff: true,
  dress: ({ dir }) => ({
    ...arms(dir),
    body: { over: (k) => coat(k, dir) + shoulders(k, dir) },
    flame: { keep: "", over: (k) => lookoutDome(k, dir) },
  }),
};
