import {
  dot,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN, sideOf } from "../../alma-mexicana/garment";
import { stickInPaw } from "../../alma-mexicana/held";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { stitches } from "../../folds";
import { strip } from "../../grand-prix/props/panel";
import { standCollar } from "../../grand-prix/props/race-suit";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { belt } from "../../stars-stripes/props/belt";
import { openVest } from "../../stars-stripes/props/open-vest";
import type { SleeveCut } from "../../sleeve";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { onSkull } from "../props/on-skull";
import { pawFur } from "../props/paw-fur";
import { blowpipe } from "./blowpipe";

const INK = "#2a140c";
const BASALT = fabric("cotton", "#4b4856", {
    light: "#9d97ac",
    deep: "#26222e",
  }),
  LINING = fabric("silk", "#ff9a3c", { light: "#ffe0a0", deep: "#c24e18" }),
  APRON = fabric("hemp", "#a05a30", { light: "#e6ab7a", deep: "#5a2c16" }),
  GLOVE = fabric("cotton", "#e0a860", { light: "#ffe2b4", deep: "#955e2a" });

const { front, side } = ARM_POSES.cindrake;
const sleeve = (cuff: NonNullable<SleeveCut["cuff"]>, long: number) =>
  sleevesPawOut(
    { fabric: BASALT, ink: INK, ease: [3, 3.6, 3.6], cuff },
    { front, side, long },
  );
const bare = sleeve({ fabric: LINING, share: 0.2, line: LINING.light }, 0.66),
  // The arm that holds the pipe is in the glove up to its elbow.
  long = sleeve({ fabric: GLOVE, share: 0.6, line: GLOVE.deep }, 0.66);
const sleeves = (view: TailorView) => {
  const held = view.armsDir === "up" ? "armR" : "armL";
  const worn = bare(view);
  return view.arms === "raised" ? worn : { ...worn, [held]: long(view)[held] };
};

/** The coat's lining, turned out down both fronts. */
const facings = (on: Drape, u0: number, u1: number) => {
  const wide = 0.18;
  const one = (from: number) => {
    const run = (u: number) => smooth(on.down(u, 106, 172), false);
    return (
      path(
        strip(on, [from, from + wide], [104, 172]),
        LINING.base,
        ' stroke="none"',
      ) +
      line(run(from + wide * 0.4), LINING.light, 1.6, 0.8) +
      line(run(from) + run(from + wide), LINING.deep, 1.3)
    );
  };
  return (
    (u1 < 0.98 ? one(u1 - wide + 0.02) : "") +
    (u0 > -0.98 ? one(u0 - 0.02) : "")
  );
};
const coat = (k: Kit, dir: RedesignView) => {
  const on = GOWN.on[sideOf(dir)];
  return (
    garment(k, dir, { cut: GOWN, cloth: APRON, ink: INK, folds: [] }) +
    openVest(k, dir, on, {
      cloth: BASALT,
      hem: 165,
      gap: [0.14, 0.34],
      sewnOn: (_, u0, u1) =>
        facings(on, u0, u1) +
        stitches(on.level(160, u0, u1), BASALT.light, 1) +
        (dir === "up"
          ? line(smooth(on.down(0, 142, 170), false), BASALT.deep, 2)
          : ""),
    }) +
    belt(on, dir, {
      v: 146,
      wide: 5,
      leather: APRON,
      ink: INK,
      buckle:
        path("M-5 -4.8H5V4.8H-5Z", "#f0b84a", ' stroke-width="1.6"') +
        path("M-2.2 -2.2H2.2V2.2H-2.2Z", APRON.deep, ' stroke="none"'),
    }) +
    standCollar(k, dir, LINING, false)
  );
};
/** A close leather cap, its top left open for the flame, laced in four seams. */
const CAP = {
  head: "cindrake",
  brow: 68,
  nape: 82,
  tall: 13,
  thick: 1.8,
} as const;
const cap = (k: Kit, dir: RedesignView) => {
  const edges = onSkull(CAP, dir),
    [top, foot] = [edges(0), edges(1)];
  const seams = [1.2, 3, 5, 6.8]
    .map((at) => {
      const i = Math.floor(at),
        t = at - i;
      const on = (run: Pt[]) =>
        [0, 1].map((a) => run[i]![a]! + (run[i + 1]![a]! - run[i]![a]!) * t);
      return `M${on(top)
        .map((v) => v.toFixed(1))
        .join(" ")}L${on(foot)
        .map((v) => v.toFixed(1))
        .join(" ")}`;
    })
    .join("");
  return `<g data-hat="worn">${k.form(
    `${smooth(top, false)}${smooth([...foot].reverse(), false).replace("M", "L")}Z`,
    clothFill(k, "cap", APRON, [56, 56, 144, 76]),
    line(seams, APRON.deep, 1.6) +
      line(smooth(edges(0.1), false), GLOVE.base, 3.4) +
      line(smooth(edges(0.92), false), APRON.deep, 4, 0.7) +
      stitches(smooth(edges(0.74), false), APRON.light, 1),
  )}${[2, 4, 6]
    .map((i) => {
      const x = (top[i]![0] + foot[i]![0]) / 2,
        y = (top[i]![1] + foot[i]![1]) / 2 + 0.6;
      return dir === "up"
        ? ""
        : dot(x, y, 2.3, 2.3, INK) + dot(x, y, 1.4, 1.4, "#ffd27a");
    })
    .join("")}</g>`;
};
const pipe = stickInPaw(
  "blowpipe",
  { fur: pawFur(GLOVE.light, GLOVE.base, INK) },
  blowpipe,
  {
    down: { foot: [68, 163], top: [31, 99], at: [58.7, 147], wrist: [68, 134] },
    left: {
      foot: [72, 158],
      top: [18, 122],
      at: [59.5, 149.6],
      wrist: [70.8, 134],
    },
    up: {
      foot: [132, 163],
      top: [169, 99],
      at: [141.3, 147],
      wrist: [132, 134],
    },
  },
);

/** Cindrake "Volcano Forge": it blows glass in the crater, one slow breath at a time. */
export const VOLCANO_FORGE: TailoredCostume = {
  whole: true,
  bareWrists: true,
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), pipe(view)),
      body: { over: (k) => coat(k, dir) },
      head: { over: (k) => cap(k, dir) },
    };
  },
};
