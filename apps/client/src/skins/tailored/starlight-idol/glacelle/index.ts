import { bandFrontEnd, edgeOn } from "../../props/edge-on";
import {
  flat,
  group,
  line,
  mirrored,
  mirroredPath,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN, sideOf } from "../../alma-mexicana/garment";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import { sewn } from "../../drape";
import { frill } from "../../edging";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import type { TiltedRing } from "../../props/tilted-ring";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { headband } from "../props/headband";
import { softGlow } from "../props/soft-glow";

const INK = "#6b224a";
const SATIN = fabric("silk", "#fdfbff", { light: "#ffffff", deep: "#b9a6d6" }),
  TULLE = fabric("silk", "#d3eeff", { light: "#ffffff", deep: "#86a9d8" }),
  SILVER = fabric("silk", "#dbe9f8", { light: "#ffffff", deep: "#8ea4cc" });
const ROSE = "#ff9fd0";

// ---------------------------------------------------------------- The gown
const gown = (k: Kit, dir: RedesignView) => {
  const on = GOWN.on[sideOf(dir)];
  const layer = (v: number, name: string, deep: number) =>
    frill(k, name, [...on.along(v, -0.97, 0.97)].reverse(), {
      cloth: TULLE,
      count: 7,
      deep,
    });
  return (
    garment(k, dir, {
      cut: GOWN,
      cloth: SATIN,
      ink: INK,
      folds: [
        [-0.62, 142, 8],
        [-0.2, 146, 7],
        [0.24, 144, 7],
        [0.64, 140, 8],
      ],
      sewnOn: (_, round) =>
        // Ice climbs the hem in points, tall and short in turn.
        flat(
          Array.from({ length: 13 }, (_, i) => {
            const u = -0.96 + i * 0.16,
              tall = i % 2 ? 6 : 10,
              a = round.spot(Math.max(-1, u - 0.08), 168),
              b = round.spot(Math.min(1, u + 0.08), 168),
              tip = round.spot(u, 164 - tall);
            return `M${a.x} ${a.y}L${tip.x} ${tip.y}L${b.x} ${b.y}Z`;
          }).join(""),
          TULLE.base,
          0.95,
        ) +
        line(round.level(138), SILVER.deep, 5, 0.7) +
        line(round.level(138), SILVER.base, 3.4) +
        line(round.level(137.2), "#ffffff", 1),
    }) +
    layer(122, "tulle", 6.4) +
    (dir === "up"
      ? sash()
      : sewn(gem(4.4), on.spot(dir === "left" ? -0.5 : 0, 138)))
  );
};
/** The sash is tied behind, its ends straight down. */
const sash = () => {
  const bow =
    "M100 138Q90 130 87 137Q89 144 100 139Q111 144 113 137Q110 130 100 138M99 140L95 156M101 140L105 156";
  return line(bow, INK, 5.6) + line(bow, SILVER.base, 3.2);
};
/** The pink stone, cut in facets. */
const gem = (r: number) =>
  path(
    `M0 ${-r * 1.25}L${r} ${-r * 0.3}L${r * 0.7} ${r}H${-r * 0.7}L${-r} ${-r * 0.3}Z`,
    ROSE,
    ' stroke-width="1.7"',
  ) +
  flat(`M0 ${-r * 1.25}L${-r} ${-r * 0.3}L0 ${r * 0.1}Z`, "#ffe3f1") +
  flat(`M0 ${r * 0.1}L${r * 0.7} ${r}H${-r * 0.7}Z`, "#e0649f");

// --------------------------------------------------------------- The tiara
const RING: TiltedRing = {
  head: "glacelle",
  brow: 67,
  nape: 73,
  tall: 4.6,
  thick: 0.6,
};
/** One splinter of clear ice on its foot, lit from the left. */
const icicle = (k: Kit, name: string, tall: number) =>
  k.form(
    `M-4.6 1L-5 ${-tall * 0.62}L0 ${-tall}L5 ${-tall * 0.62}L4.6 1Z`,
    k.linear(
      name,
      [-5, -tall, 5, 0],
      [
        [0, "#ffffff"],
        [0.5, "#bfeaff"],
        [1, "#7fb6ea"],
      ],
    ),
    flat(`M0 ${-tall}L-5 ${-tall * 0.62}L-1.6 1H-4.6Z`, "#ffffff", 0.6) +
      line(`M0 ${-tall}L1.4 1`, "#6ea2d8", 1, 0.7),
  );
const POINTS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [-0.66, 11],
    [0.66, 11],
    [-0.36, 17],
    [0.36, 17],
    [0, 25],
  ],
  left: [
    [-0.3, 11],
    [-0.66, 17],
    [-0.96, 25],
  ],
  up: [],
};
const tiara = (k: Kit, dir: RedesignView) =>
  standingRound(
    dir,
    RING,
    POINTS[dir].map(([u, tall], i) => ({ art: icicle(k, `ice${i}`, tall), u })),
    26,
  ) +
  headband(k, dir, RING, SILVER) +
  (dir === "left"
    ? edgeOn(bandFrontEnd(RING), {
        shape: "M0 -6L4.8 -1.4L3.4 4.8L-3.4 4.8L-4.8 -1.4Z",
        wall: "#b0437c",
        face: softGlow(k, { r: 14, color: "#ffc4e4" }, gem(4.8)),
        deep: 1.8,
        wide: 0.56,
      })
    : standingRound(
        dir,
        RING,
        dir === "up"
          ? []
          : [
              {
                art: group(
                  softGlow(k, { r: 14, color: "#ffc4e4" }, gem(4.8)),
                  "translate(0 1)",
                ),
                u: 0,
              },
            ],
        0,
      ));

// ---------------------------------------------------------- The puff sleeves
/** A puff of tulle round the root of a fin, on the viewer's right. */
const PUFF = {
  shape:
    "M112 110Q124 104.6 132 109Q138.6 114 139.4 126Q139.6 138 130 148.6Q124 147.6 121 138.6Q115 124 112 110Z",
  outline:
    "M112 110Q124 104.6 132 109Q138.6 114 139.4 126Q139.6 138 130 148.6Q124 147.6 121 138.6",
};
const HEM: readonly Pt[] = [
  [130, 148],
  [138.4, 138],
  [138.6, 126],
  [131.6, 110.4],
];
const PAST_PUFF = "M127 60L260 60L260 210L127 210Z";
const puff = (k: Kit) =>
  k.form(
    PUFF.shape,
    clothFill(k, "puff", SATIN, [116, 108, 140, 148]),
    [118, 128, 138]
      .map((y, i) =>
        fold(
          k,
          `p${i}`,
          [
            [115 + i * 2, y],
            [125, y - 1],
            [137, y + 1],
          ],
          4,
          SATIN,
          { depth: 0.6 },
        ),
      )
      .join("") +
      line(smooth(HEM, false), TULLE.deep, 11) +
      line(smooth(HEM, false), TULLE.base, 8.6) +
      line(smooth(HEM, false), "#ffffff", 4),
    { outline: PUFF.outline },
  );
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
const puffs = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => group(puff(k), FIN.near) },
        armL: { over: (k) => group(puff(k), FIN.far) },
      }
    : {
        armR: { keep: PAST_PUFF, over: puff },
        armL: { keep: mirroredPath(PAST_PUFF), over: (k) => mirrored(puff(k)) },
      };

/**
 * Glacelle "Crystal Soprano": the high note of the winter opera, in white
 * satin and tulle, with a tiara of ice round one pink stone.
 */
export const GLACELLE: TailoredCostume = {
  dress: ({ dir }) => ({
    ...puffs(dir),
    body: { over: (k) => gown(k, dir) },
    flame: { keep: "", over: (k) => tiara(k, dir) },
  }),
};
