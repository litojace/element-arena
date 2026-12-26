import { line, mirrored, path } from "../../../../champion-redesign/kit";
import { DRESS_SLEEVES } from "../../../../champion-redesign/duskveil-dress";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN, sideOf, type Side } from "../../alma-mexicana/garment";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold, headShade } from "../../folds";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { FURS } from "../props/furs";
import { stripe } from "../props/suit";

const INK = FURS.duskveil.ink;
const NIGHT = fabric("cotton", "#3a3466", {
    light: "#a59fe0",
    deep: "#1a1636",
  }),
  SLATE = fabric("cotton", "#6a6f9c", { light: "#c9cff2", deep: "#363a60" }),
  SILVER = fabric("silk", "#d5dcee", { light: "#ffffff", deep: "#7d86a6" });
const buckle =
  path(
    "M-5.6 -4.8H5.6V4.8H-5.6Z",
    SILVER.base,
    ` stroke="${INK}" stroke-width="1.6"`,
  ) + path("M-2.6 -2.2H2.6V2.2H-2.6Z", NIGHT.deep, ' stroke="none"');
/** The cape's own drape: over both arms to the elbow. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [104, 82, 118, 4],
    [116, 68, 132, 5],
    [135, 56.6, 143.4, 5.4],
  ]),
  side: drape([
    [104, 84, 114, 4],
    [116, 74, 123, 5],
    [135, 65.6, 134, 5.4],
  ]),
};
const HEM = 134;
/** A short cape, its hem cut straight. */
const cape = (k: Kit, dir: RedesignView) => {
  const on = ROUND[sideOf(dir)];
  return (
    k.form(
      on.band(104, HEM),
      clothFill(k, "cape", NIGHT, [66, 110, 134, 132]),
      [-0.74, -0.4, 0.4, 0.74]
        .map((u, i) =>
          fold(k, `cape${i}`, on.down(u, 112, HEM + 5), 6, NIGHT, {
            depth: 0.7,
          }),
        )
        .join("") +
        headShade(k, NIGHT, [108, 122]) +
        stripe(on.level(HEM - 3), SILVER, 2.2),
    ) + (dir === "up" ? "" : sewn(clasp(k), on.spot(frontOf(dir), 123.4), 0.9))
  );
};
/** A crescent of moonstone holding the cape shut. */
const clasp = (k: Kit) =>
  softGlow(
    k,
    { r: 17, color: "#bfeaff" },
    path(
      "M-0.3 -7.6A7.6 7.6 0 1 0 7 2.9A6.4 6.4 0 0 1 -0.3 -7.6Z",
      "#f2fdff",
      ` stroke="${INK}" stroke-width="2" stroke-linejoin="round"`,
    ),
  );
const robe = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: SLATE,
    ink: INK,
    folds: [
      [-0.6, 146, 6],
      [-0.2, 148, 5],
      [0.24, 146, 5],
      [0.62, 146, 6],
    ],
    sewnOn: (_, on) =>
      stripe(on.level(162), NIGHT, 4) +
      belt(on, dir, { v: 143, wide: 5.6, leather: NIGHT, ink: INK, buckle }),
  }) + (dir === "up" ? cape(k, dir) : "");
/** The wraith's own wide sleeves, the cape's night at their ends. */
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, folds, light }: (typeof DRESS_SLEEVES)["front"],
) =>
  k.form(
    cloth,
    clothFill(k, name, SLATE, light),
    shoulderCloth(k, SLATE) +
      line(folds, SLATE.deep, 1.3, 0.7) +
      line(cuff, NIGHT.deep, 6.4) +
      line(cuff, NIGHT.base, 4.4) +
      headShade(k, SLATE, [110, 126]),
    { outline: edge },
  ) + (ends?.map((run) => fadedOut(run, INK)).join("") ?? "");
const sleeves = ({ dir }: TailorView): TailoredLayers => {
  const { front, side } = DRESS_SLEEVES;
  return dir === "left"
    ? { armR: { keep: side.paw, over: (k) => sleeve(k, "near", side) } }
    : {
        armR: { keep: front.paw, over: (k) => sleeve(k, "r", front) },
        armL: {
          keep: "M100 153.6L20 153.6L20 200L100 200Z",
          over: (k) => mirrored(sleeve(k, "l", front)),
        },
      };
};
/**
 * Duskveil "Duskwatch": the night patrol, in a slate robe and a short cape
 * with a straight hem, shut by a crescent of moonstone.
 */
export const DUSKVEIL: TailoredCostume = {
  onShoulders: true,
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => robe(k, view.dir) },
    ...(view.dir !== "up" && {
      shoulder: { over: (k) => cape(k, view.dir) },
    }),
    flame: { keep: "" },
  }),
};
