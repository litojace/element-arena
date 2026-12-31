import {
  group,
  line,
  mirroredPath,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { INK } from "../props/paint";
import { FROST, SNOW } from "./cloth";
import { freezer, otherShoulder, shoulder } from "./freezer";
import { heldPop } from "./ice-pop";

/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
/** What stays of a fin: all of it past the shoulder. */
const PAST = "M127 60L260 60L260 210L127 210Z";
const fins = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => group(shoulder(k), FIN.near) },
        armL: { over: (k) => group(shoulder(k), FIN.far) },
      }
    : {
        armR: {
          keep: PAST,
          ...(dir === "up" && { under: heldPop(dir) }),
          over: shoulder,
        },
        armL: {
          keep: mirroredPath(PAST),
          over: (k) =>
            otherShoulder(k) + (dir === "down" ? heldPop(dir)(k) : ""),
        },
      };
const TIN: Helmet = {
  head: "glacelle",
  paint: FROST,
  pods: SNOW,
  seams: [
    [-0.42, 0.42],
    [-0.3, 0.4],
  ],
  studs: SNOW,
  brow: 64,
  nape: 74,
  top: 44,
};
/** The vent its cold comes out of, icicles along the lower edge. */
const vent =
  path("M-15 -7Q0 -9.6 15 -7V6Q0 9 -15 6Z", SNOW.base, ' stroke-width="1.9"') +
  line("M-10.6 -3Q0 -5 10.6 -3M-10.6 2Q0 4 10.6 2", INK, 2.4) +
  path(
    "M-11.6 6.4L-9 13L-6 7.2L-2.6 15.6L1 7.6L4.6 13.4L7.4 7L10 10.6L12 6.2Q0 9 -11.6 6.4Z",
    "#e8fbff",
    ' stroke-width="1.5"',
  );
const hood = (k: Kit, dir: RedesignView) =>
  helmet(k, dir, TIN) +
  (dir === "up"
    ? ""
    : group(
        vent,
        dir === "left"
          ? "translate(80 55) rotate(-6) scale(.66 .84)"
          : "translate(100 53) scale(.9)",
      ));

/**
 * Glacelle "Cryo Unit": a freezer with a door in its chest and the cooling
 * pipe behind, that never runs out of ice pops.
 */
export const GLACELLE: TailoredCostume = {
  whole: true,
  dress: ({ dir }) => ({
    ...fins(dir),
    body: {
      ...(dir === "left" && { under: heldPop(dir) }),
      over: (k) => freezer(k, dir),
    },
    flame: { keep: "", over: (k) => hood(k, dir) },
  }),
};
