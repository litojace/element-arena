import { bandFrontEnd, edgeOn } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import type { Drape } from "../../drape";
import { seam } from "../../folds";
import { shard } from "../../nova-vanguard/kit/crystal";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import { onFront } from "../../starlight-idol/props/lapels";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { stripe } from "../props/suit";
import { INK, NAVY, SASH, WRAP } from "./cloth";
import { arms, GLASS } from "./gauntlets";

/** Both edges of the jacket, bound in white and closed into the sash. */
const neck = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const l = onFront(on, dir, -1),
    r = onFront(on, dir, 1),
    edges = `M${l([0.46, 104])}L${l([0, 141])}M${r([0.46, 104])}L${r([0, 141])}`;
  return (
    flat(`M${l([0.46, 104])}L${l([0, 141])}L${r([0.46, 104])}Z`, WRAP.base) +
    seam(on.down(dir === "left" ? -0.5 : 0, 116, 140), WRAP, 1) +
    line(edges, SASH.deep, 5.6) +
    line(edges, SASH.base, 3.8)
  );
};
/** The sash's knot and its two ends. */
const knot =
  path(
    "M-2 1L-8 14L-2.6 15.4L1 3ZM2 1L7 15L11.6 12.4L4 0Z",
    SASH.base,
    ` stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`,
  ) +
  dot(0, 0, 5.6, 4.8, INK) +
  dot(0, 0, 4.2, 3.5, SASH.base) +
  line("M-1.6 -2.4Q0.4 0 -1 2.6", SASH.deep, 1.1);
const jacket = (k: Kit, dir: RedesignView) =>
  seat(k, dir, NAVY) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: NAVY,
    ink: INK,
    backSeam: true,
    sewnOn: (_, on) =>
      neck(on, dir) +
      stripe(on.level(156), SASH, 2.4) +
      belt(on, dir, {
        v: 144,
        wide: 7.4,
        leather: SASH,
        ink: INK,
        buckle: group(knot, "scale(1.05)"),
      }),
  });
const BAND: TiltedRing = {
  head: "auralynx",
  brow: 66,
  nape: 71,
  tall: 5.6,
  thick: 0.5,
};
/** A fighter's brow band, one small crystal set in it. */
const browBand = (k: Kit, dir: RedesignView) =>
  headband(k, dir, BAND, NAVY, (run) => line(run(0.86), SASH.base, 1.6)) +
  (dir === "left"
    ? edgeOn(bandFrontEnd(BAND), {
        shape: "M-5.4 1Q-4 -6 0 -9Q4 -6 5.4 1Q3 5 0 5Q-3 5 -5.4 1Z",
        wall: NAVY.deep,
        face: group(shard(k, 5.4, 14, GLASS, 1.8), "translate(0 5)"),
        deep: 1.4,
        wide: 0.6,
      })
    : standingRound(
        dir,
        BAND,
        dir === "up"
          ? []
          : [
              {
                art: group(shard(k, 5.4, 14, GLASS, 1.8), "translate(0 5)"),
                u: 0,
              },
            ],
        0,
      ));

/**
 * Auralynx "Prism Fist": a fighter in a navy wrap jacket and a rose sash,
 * both forearms shut in gauntlets of prism crystal, one of them alight.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [158, 163], longer: 4, rides: 5 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NAVY),
      ...arms(view),
      body: { over: (k) => jacket(k, dir) },
      flame: { keep: "", over: (k) => browBand(k, dir) },
    };
  },
};
