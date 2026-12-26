import {
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { crossedFront } from "../../crossed-front";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { bunko, obi, type Obi } from "../obi";
import { snowRing, type Placed } from "../patterns";
import { FROST, ICE, INK, RED, SHADE, SNOW } from "./cloth";

/**
 * The snow princess's furisode: the long-sleeved kimono of a young woman, in
 * white crepe with snow rings, its hem fading into ice blue. It hangs straight
 * to the end of her tail.
 */
type Side = "front" | "side";
const CUT: Record<Side, string> = {
  front:
    "M82 106Q74 111 71.6 119Q68 134 68.4 150L65.6 168Q100 178.4 134.4 168L131.6 150Q132 134 128.4 119Q126 111 118 106Z",
  side: "M85 106Q78.6 111 76.6 119Q71.4 134 72 150L69 168Q100 178 131 168L127 150Q127.4 134 122.4 119Q120 111 114 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 78, 122, 5],
    [119, 71.6, 128.4, 6],
    [134, 68.6, 131.4, 7],
    [150, 68.4, 131.6, 7.6],
    [168, 65.6, 134.4, 6.6],
  ]),
  side: drape([
    [108, 82, 117, 5],
    [119, 76.6, 122.4, 6],
    [134, 72.6, 126.4, 7],
    [150, 72, 127, 7.6],
    [168, 69, 131, 6.6],
  ]),
};
const RINGS: Record<RedesignView, readonly Placed[]> = {
  down: [
    [0.46, 160, 7.4],
    [-0.1, 163, 5],
    [0.14, 155, 3.6],
    [-0.74, 161, 5],
  ],
  left: [
    [0.3, 160, 7.4],
    [-0.12, 163.6, 4.6],
    [0.72, 163, 4.4],
    [-0.76, 160, 4.6],
  ],
  up: [
    [-0.46, 161, 7.4],
    [0.1, 164, 5],
    [0.5, 159, 5.6],
  ],
};
const WAIST: Obi = {
  cloth: ICE,
  scarf: RED,
  cord: ["#f6d36a", "#d8283e", INK],
  ink: INK,
  from: 129,
  to: 145,
  woven: (on) =>
    line(on.level(133.4) + on.level(144), "#dff4ff", 1, 0.8) +
    [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75]
      .map((u) =>
        snowRing(on, [u, 141.4, 1.7], { fill: "#ffffff", rim: "#ffffff" }),
      )
      .join(""),
};
/**
 * Where the over front ends, at the wearer's right: it opens on its lining.
 * `past` is the way from its edge to the wearer's right.
 */
const OVERLAP = {
  down: { top: -0.3, foot: -0.42, past: -1 },
  left: { top: -0.62, foot: -0.74, past: -1 },
  right: { top: -0.3, foot: -0.18, past: 1 },
} as const;
const overlap = (k: Kit, on: Drape, facing: keyof typeof OVERLAP) => {
  const { top, foot, past } = OVERLAP[facing];
  const run = [0, 0.34, 0.67, 1].map((t): Pt => {
    const { x, y } = on.spot(top + (foot - top) * t * t, 145 + 25 * t);
    return [x, y];
  });
  const [x, y] = run[3];
  return (
    fading(k, "under", run, 9 * past, SNOW.deep, 0.7) +
    flat(
      `M${run[2].map((v) => v.toFixed(1)).join(" ")}L${(x + 6.4 * past).toFixed(1)} ${(y + 1).toFixed(1)}H${(x - past).toFixed(1)}Z`,
      RED.base,
    ) +
    seam(run, SNOW, 1.4)
  );
};
/** The dye at the hem, from the white of the cloth into ice. */
const dipped = (k: Kit, foot: number) =>
  flat(
    `M20 ${foot - 11}H180V${foot + 14}H20Z`,
    k.linear(
      `dip${foot}`,
      [0, foot - 10, 0, foot + 8],
      [
        [0, ICE.base, 0],
        [0.6, ICE.base, 0.45],
        [1, ICE.base, 0.85],
      ],
    ),
  );
const rings = (on: Drape, placed: readonly Placed[]) =>
  placed
    .map((at, i) =>
      snowRing(on, at, {
        fill: i % 2 ? "#ffffff" : FROST,
        rim: ICE.base,
        arms: i % 2 ? ICE.base : "#ffffff",
      }),
    )
    .join("");
export const robe =
  ({ dir, facing }: TailorView) =>
  (k: Kit) => {
    const side: Side = dir === "left" ? "side" : "front",
      on = ROUND[side],
      fall = (u: number, name: string, wide: number) =>
        fold(k, name, on.down(u, 147, 172), wide, SNOW, { depth: 0.55 });
    return (
      k.form(
        CUT[side],
        clothFill(k, "robe", SNOW, [70, 118, 130, 150]),
        dipped(k, 168) +
          rings(on, RINGS[dir]) +
          fall(0.62, "r0", 6) +
          (dir === "up" ? fall(-0.6, "r1", -6) : fall(0.2, "r1", 5)) +
          (facing === "up"
            ? seam(on.down(0, 110, 172), SNOW, 1.1)
            : overlap(k, on, facing) +
              crossedFront(k, facing, {
                neck: "#ffffff",
                shade: INK,
                band: {
                  cloth: ICE,
                  on: SNOW,
                  worked: (lineAt) => line(lineAt(0.42), RED.base, 1.3),
                },
              })) +
          line(on.level(167.4), RED.base, 2.6) +
          fading(k, "robefar", on.down(1, 110, 174), 13, SNOW.deep, 0.6, true) +
          headShade(k, SNOW, SHADE),
      ) + obi(k, on, dir, WAIST)
    );
  };

// ------------------------------------------------------------------- Sleeves
/**
 * A furisode's sleeve hangs from the arm almost to the hem, its lower corners
 * rounded; only its upper part is open for the fin. On the viewer's right.
 */
const SLEEVE =
    "M118.6 116.4Q130 109.6 143 108.4Q148.6 119 150.6 133.6Q153.6 149 153 160Q150.6 168.4 140 168.6Q130 168.4 126.4 162Q124.6 150 121 139Z",
  MOUTH = "M143 108.4Q148.6 119 150.6 133.6",
  SLIT = "M150.6 133.6Q153.6 149 153 160Q150.6 168.4 140 168.6";
const HANGING = drape([
  [108, 118, 144, 2],
  [134, 120, 150.6, 2],
  [170, 126, 154, 2],
]);
/** What it leaves of its fin: all past its mouth. */
const PAST_MOUTH = "M141 60L260 60L260 210L141 210Z";
const sleeve: Piece = (k) =>
  k.form(
    SLEEVE,
    clothFill(k, "sleeve", SNOW, [118, 116, 154, 150]),
    dipped(k, 163) +
      rings(HANGING, [
        [0.1, 152, 7],
        [-0.3, 138, 4.4],
        [0.5, 162, 3.6],
      ]) +
      fold(
        k,
        "sf",
        [
          [128, 116],
          [134, 136],
          [133, 164],
        ],
        6,
        SNOW,
        { depth: 0.6 },
      ) +
      line(SLIT, RED.base, 3.4) +
      line(MOUTH, RED.base, 5) +
      headShade(k, SNOW, SHADE),
  );
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
const set =
  (piece: Piece, transform: string): Piece =>
  (k) =>
    group(piece(k), transform);
export const sleeves = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: set(sleeve, FIN.near) },
        armL: { over: set(sleeve, FIN.far) },
      }
    : {
        armR: { keep: PAST_MOUTH, over: sleeve },
        armL: {
          keep: "M59 60L-60 60L-60 210L59 210Z",
          over: (k) => mirrored(sleeve(k)),
        },
      };

/** The bow on her back: whole from behind, its wings peeping past the sides. */
export const backBow =
  (dir: RedesignView): Piece =>
  (k) =>
    bunko(k, {
      cloth: ICE,
      lining: RED.base,
      at: dir === "left" ? [131, 133] : [100, dir === "up" ? 133 : 130],
      wide: dir === "left" ? 0.6 : 1,
    });
