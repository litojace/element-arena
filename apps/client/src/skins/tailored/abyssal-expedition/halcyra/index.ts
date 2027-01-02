import { raisedWingSleeves, UNDERSIDE } from "../../raised-wing-sleeves";
import {
  dot,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { dial } from "../props/dial";
import { hose } from "../props/hose";
import { BRASS } from "../props/metal";
import { weightBelt } from "../props/weight-belt";
import { BLUE, FLARE, INK, LEATHER, NEEDLE } from "./cloth";
import { wingSleeves } from "./wing-sleeves";

/** The compass rose's needle: one half lit, one dark. */
const COMPASS =
  path("M0 -6.4L2.2 0H-2.2Z", "#e8443a", ` stroke="${INK}" stroke-width=".8"`) +
  path("M0 6.4L2.2 0H-2.2Z", "#ffffff", ` stroke="${INK}" stroke-width=".8"`) +
  dot(0, 0, 1.2, 1.2, INK);
const HOSE: Record<"down" | "left", string> = {
  down: "M81 121Q67 134 73.6 151",
  left: "M75 122Q68 134 75 149",
};
const scarf = (k: Kit, dir: RedesignView) =>
  neckKerchief(k, dir, FLARE, FLARE.light);
const jacket = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: BLUE,
    ink: INK,
    backSeam: true,
    sewnOn: (kit, on) => {
      const c = frontOf(dir);
      return (
        weightBelt(on, dir, { web: LEATHER, metal: BRASS, ink: INK, v: 153 }) +
        (dir === "up"
          ? ""
          : seam(on.down(c, 118, 150), BLUE, 1.8) +
            sewn(
              dial(kit, {
                r: 10,
                metal: BRASS,
                glass: NEEDLE,
                lit: "#fff6d8",
                ink: INK,
                face: `<g transform="rotate(28)">${COMPASS}</g>`,
              }),
              on.spot(dir === "left" ? c + 0.1 : 0.34, 139),
              dir === "left" ? 0.9 : 1,
            ))
      );
    },
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], BRASS, INK, 4)) +
  scarf(k, dir);
/** A soft flying cap in leather panels, its crest free behind it. */
const CAP: CloseCap = {
  head: "halcyra",
  cloth: LEATHER,
  brow: 64,
  nape: 78,
  top: 48,
  past: 0.4,
  full: 0.42,
  worn: (_, { rib, edge }) =>
    [-0.42, 0.42].map((u) => seam(rib(u), LEATHER, 1.6)).join("") +
    line(
      smooth(
        edge.map(([x, y]): Pt => [x, y - 2]),
        false,
      ),
      BRASS.base,
      2.2,
    ),
};

/** Its flaps, over the cheeks: both from the front, the near one in profile. */
const FLAP: Record<RedesignView, readonly string[]> = {
  down: [
    "M62 64H77Q70 82 67 95Q63 100 58.6 95.6Q55 80 62 64Z",
    "M138 64H123Q130 82 133 95Q137 100 141.4 95.6Q145 80 138 64Z",
  ],
  left: ["M103 66Q104 86 111 97Q118 103 124.6 96Q131 84 133 68Z"],
  up: [
    "M62 66H77Q70 84 67 95Q63 100 58.6 95.6Q55 80 62 66Z",
    "M138 66H123Q130 84 133 95Q137 100 141.4 95.6Q145 80 138 66Z",
  ],
};
const flyingCap = (k: Kit, dir: RedesignView) =>
  FLAP[dir]
    .map((d, i) =>
      k.form(
        d,
        clothFill(k, `flap${i}`, LEATHER, [56, 70, 142, 98]),
        `<path d="${d}" fill="none" stroke="${LEATHER.light}" stroke-width="4.4" opacity=".5"/>`,
      ),
    )
    .join("") + closeCap(k, dir, CAP);

/**
 * Halcyra "Current Pilot": at the wheel of the crew's submersible, in a short
 * sea-blue jacket, a flare-orange scarf and the lit compass on its chest.
 */
export const HALCYRA: TailoredCostume = {
  heldOff: true,
  // Its sighting lens would lie over the ear flap.
  takesOff: ["flame"],
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(
        view,
        wingSleeves(dir, (k) => scarf(k, dir)),
        UNDERSIDE.short,
      ),
      body: { over: (k) => jacket(k, dir) },
      head: { over: (k) => flyingCap(k, dir) },
    };
  },
};
