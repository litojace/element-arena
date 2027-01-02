import { group, line } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { SpinePoint } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, SHIRT_HEM } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { onFront } from "../../starlight-idol/props/lapels";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { stripe } from "../props/suit";
import { CLOTH, INK, STEEL, WRAP } from "./cloth";
import { hood, underHood } from "./hood";

const across = ({ x, y, half, dx, dy }: SpinePoint) => {
  const w = half + 4;
  return `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`;
};
/** Wound to the elbow, then a guard of plain steel. */
const SLEEVE: SleeveCut = {
  fabric: CLOTH,
  ink: INK,
  ease: [2.6, 3.4, 2.4],
  cuff: { fabric: STEEL, share: 0.34, line: "#ffffff" },
  crush: 0.3,
  worn: (spots) =>
    [2, 4].map((i) => line(across(spots[i]), WRAP.base, 1.8)).join(""),
};
const LONG = 0.42;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH);
const arms = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
        armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", FRONT, SLEEVE, "under"),
        armL: sleeved("l", otherArm(FRONT), SLEEVE, "under"),
      };
/** One bright drop of ink in a steel setting. */
const DROP =
  "M0 -9.4Q6.8 -0.6 6.4 3.4Q5.4 8.6 0 8.6Q-5.4 8.6 -6.4 3.4Q-6.8 -0.6 0 -9.4Z";
const clasp = (k: Kit) =>
  softGlow(
    k,
    { r: 19, color: "#c9a0ff" },
    k.form(DROP, STEEL.base, "") +
      group(
        k.form(
          DROP,
          k.radial(
            "drop",
            [-1.6, 1, 9],
            [
              [0, "#f6eaff"],
              [0.5, "#b47cff"],
              [1, "#6a34cc"],
            ],
          ),
          line("M-2.8 2Q-3 5 -0.6 6", "#ffffff", 1.6),
        ),
        "translate(0 .8) scale(.66)",
      ),
  );
/** The bands wound over the chest, crossing where the clasp is. */
const bands = (on: Drape, dir: RedesignView) => {
  if (dir === "up")
    return [122, 131].map((v) => stripe(on.level(v), WRAP, 3)).join("");
  const l = onFront(on, dir, -1),
    r = onFront(on, dir, 1);
  return [
    `M${l([0.62, 104])}L${r([0.62, 141])}`,
    `M${r([0.62, 104])}L${l([0.62, 141])}`,
  ]
    .map((d) => stripe(d, WRAP, 4.4))
    .join("");
};
const suit = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: CLOTH,
    ink: INK,
    sewnOn: (_, on) =>
      bands(on, dir) +
      belt(on, dir, { v: 146, wide: 7.4, leather: WRAP, ink: INK }) +
      line(on.level(147.6), WRAP.deep, 1.1, 0.8) +
      (dir === "up" ? "" : sewn(clasp(k), on.spot(frontOf(dir), 127))),
  });

/**
 * Shadopus "Inkshade": seen only when it wants to be, in ink-dark cloth wound
 * close, steel on its forearms, one bright drop of ink at the throat of its hood.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: SHIRT_HEM },
  dress: ({ dir }) => ({
    ...arms(dir),
    body: { over: (k) => suit(k, dir) },
    head: { keep: underHood(dir) },
    flame: { keep: "", over: (k) => hood(k, dir) },
  }),
};
