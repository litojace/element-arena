import {
  dot,
  group,
  line,
  mirroredPath,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { onFins } from "../../fins";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import { fur } from "../../stars-stripes/props/fur";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { stripe } from "../props/suit";
import { DEEP, ICE, INK, SNOW } from "./cloth";
import { iceCrown } from "./crown";

/** Rows of stitching round it, the down puffed between them. */
const quilted = (on: Drape, dir: RedesignView) => {
  const rows = [122, 131, 140, 149]
    .map((v) => {
      const d = on.level(v);
      return (
        line(d, ICE.deep, 1.5, 0.85) +
        group(line(d, "#ffffff", 1.7, 0.75), "translate(0 2)")
      );
    })
    .join("");
  const c = frontOf(dir);
  return (
    rows +
    (dir === "up"
      ? ""
      : line(smooth(on.down(c, 112, 164), false), DEEP.base, 4.6) +
        line(smooth(on.down(c, 112, 164), false), DEEP.light, 1.1))
  );
};
/** Six arms, each with one pair of barbs. */
const FLAKE = "M0 0V-8M-2.8 -7.4L0 -4.8L2.8 -7.4";
const flake = (wide: number, color: string) =>
  [0, 60, 120, 180, 240, 300]
    .map((turn) => group(line(FLAKE, color, wide), `rotate(${turn})`))
    .join("");
const brooch = (k: Kit) =>
  softGlow(
    k,
    { r: 18, color: "#d6f6ff" },
    dot(0, 0, 11.6, 11.6, INK) +
      dot(0, 0, 9.9, 9.9, DEEP.base) +
      flake(1.9, "#f4fdff"),
  );
const NECK: Record<RedesignView, string> = {
  down: "M71 113Q100 127 129 113",
  left: "M74 114Q100 127 128 112",
  up: "M71 115Q100 126 129 115",
};
const HEM: Record<"front" | "side", readonly Pt[]> = {
  front: [
    [66, 163],
    [83, 166.4],
    [100, 167.4],
    [117, 166.4],
    [134, 163],
  ],
  side: [
    [69.6, 163],
    [85, 166.4],
    [101, 167.4],
    [119, 166.4],
    [135, 162.6],
  ],
};
const coat = (k: Kit, dir: RedesignView) => {
  const side = sideOf(dir),
    on = GOWN.on[side];
  return (
    garment(k, dir, {
      cut: GOWN,
      cloth: ICE,
      ink: INK,
      folds: [],
      sewnOn: () => quilted(on, dir) + stripe(on.level(156), DEEP, 2.4),
    }) +
    fur(smooth(HEM[side], false), 8.4, SNOW) +
    fur(NECK[dir], 11, SNOW) +
    (dir === "up" ? "" : sewn(brooch(k), on.spot(frontOf(dir), 133), 0.94))
  );
};
/** A short quilted sleeve at the root of a fin, on the viewer's right. */
const SLEEVE =
  "M112 110Q124 104.6 132 109Q138.6 114 139.4 126Q139.6 138 130 148.6Q124 147.6 121 138.6Q115 124 112 110Z";
const PAST = "M127 60L260 60L260 210L127 210Z";
const sleeve = (k: Kit) =>
  k.form(
    SLEEVE,
    clothFill(k, "sleeve", ICE, [116, 108, 140, 148]),
    ["M114 118Q125 117 139 121", "M118 129Q128 127 141 131"]
      .map((d) => line(d, ICE.deep, 1.5, 0.85))
      .join(""),
    { outline: SLEEVE.slice(0, SLEEVE.indexOf("Q124 147.6")) },
  ) + fur("M136 118.4Q138 130 131 143", 7, SNOW);
const sleeves = (view: TailorView): TailoredLayers => {
  const worn = onFins(view, sleeve);
  return view.dir === "left"
    ? worn
    : {
        armR: { ...worn.armR, keep: PAST },
        armL: { ...worn.armL, keep: mirroredPath(PAST) },
      };
};

/**
 * Glacelle "Frost Sentinel": the watch at the edge of winter, in a quilted
 * ice-blue coat edged with fur, a crown of ice and a snowflake at the breast.
 */
export const GLACELLE: TailoredCostume = {
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => coat(k, view.dir) },
    flame: { keep: "", over: (k) => iceCrown(k, view.dir) },
  }),
};
