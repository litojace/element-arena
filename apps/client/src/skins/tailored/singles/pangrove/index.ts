import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { hungFromPaw } from "../../alma-mexicana/held";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { fabric } from "../../fabric";
import { stitches } from "../../folds";
import { LOW_ARM } from "../../grand-prix/props/low-arm";
import { strip } from "../../grand-prix/props/panel";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { belt } from "../../stars-stripes/props/belt";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { pawFur } from "../props/paw-fur";
import { pail } from "./pail";

const INK = "#4a2c08";
const BARK = fabric("cotton", "#7c5232", { light: "#c79a6c", deep: "#48290f" }),
  MOSS = fabric("cotton", "#6d8f3a", { light: "#c0d97e", deep: "#3e5a1e" }),
  AMBER = fabric("silk", "#f28f1c", { light: "#ffd98a", deep: "#a4500c" }),
  LEATHER = fabric("cotton", "#5c3418", { light: "#b07a48", deep: "#341a08" });

const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: MOSS,
    ink: INK,
    ease: [2.8, 3.4, 3.6],
    cuff: { fabric: BARK, share: 0.2, line: BARK.light },
  },
  { front, side, long: 0.56, out: LOW_ARM },
);
const jacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  const pocket = strip(on, [c + 0.3, c + 0.72], [150, 157]);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: MOSS,
      ink: INK,
      sewnOn: () =>
        (dir === "up"
          ? line(smooth(on.down(0, 112, 158), false), MOSS.deep, 1.8)
          : line(smooth(on.down(c, 118, 160), false), MOSS.deep, 1.8) +
            flat(pocket, MOSS.deep, 0.45)) +
        stitches(on.level(155), MOSS.light, 1),
    }) +
    belt(on, dir, {
      v: 145,
      wide: 4.8,
      leather: LEATHER,
      ink: INK,
      buckle:
        path("M-4.6 -4.4H4.6V4.4H-4.6Z", "#e8b34a", ' stroke-width="1.6"') +
        flat("M-2 -2H2V2H-2Z", LEATHER.deep),
    }) +
    neckKerchief(k, dir, AMBER, "#ffe9b0")
  );
};

/** A cap sewn of broad leaves, their points round the brow and the stalk still on. */
const CAP: CloseCap = {
  head: "pangrove",
  cloth: MOSS,
  brow: 62,
  nape: 65,
  top: 43,
  past: 0.8,
  full: 0.5,
  worn: (_, on) =>
    [-0.72, -0.36, 0, 0.36, 0.72]
      .map((u) => line(smooth(on.rib(u), false), MOSS.deep, 1.7, 0.85))
      .join("") +
    [-0.54, -0.18, 0.18, 0.54]
      .map((u) => line(smooth(on.rib(u), false), MOSS.light, 1.1, 0.8))
      .join(""),
};
const cap = (k: Kit, dir: RedesignView) => {
  let foot: readonly Pt[] = [],
    middle = 100;
  const crown = closeCap(k, dir, {
    ...CAP,
    worn: (kit, on, seen) => {
      foot = [-0.96, -0.72, -0.36, 0, 0.36, 0.72, 0.96].map((u) =>
        on.rib(u).at(-1)!,
      );
      middle = on.middle;
      return CAP.worn!(kit, on, seen);
    },
  });
  // Each leaf's own point, past the edge.
  const points = foot
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = foot[i]!;
      return `M${px} ${py - 2}Q${px + 1} ${py + 5} ${(px + x) / 2} ${(py + y) / 2 + 8}Q${x - 1} ${y + 5} ${x} ${y - 2}Z`;
    })
    .join("");
  const stalk = `M${middle} 45Q${middle - 1} 37 ${middle + 5} 31`;
  return (
    path(
      points,
      MOSS.base,
      ` stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`,
    ) +
    crown +
    line(stalk, INK, 7) +
    line(stalk, "#8a6a34", 4)
  );
};
const carried = hungFromPaw(
  "pail",
  { fur: pawFur("#fff6d8", "#e0a43a", INK), claws: "#fbf1d6" },
  pail,
  {
    down: { at: [56, 140], wrist: [60.6, 129] },
    left: { at: [58, 140], wrist: [62.6, 129] },
    up: { at: [144, 140], wrist: [139.4, 129] },
  },
);

/** Pangrove "Golden Sap": one tap, one pail, and thank you to the tree. */
export const GOLDEN_SAP: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, BARK, true),
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => seatOf(k, dir, BARK) + jacket(k, dir) },
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
