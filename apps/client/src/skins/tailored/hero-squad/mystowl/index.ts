import { bandFrontEnd, edgeOn } from "../../props/edge-on";
import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN, sideOf } from "../../alma-mexicana/garment";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { standCollar } from "../../nova-vanguard/kit/collar";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import { belt } from "../../stars-stripes/props/belt";
import { openVest } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { FURS } from "../props/furs";

const INK = FURS.mystowl.ink;
const PLUM = fabric("silk", "#6b3a86", { light: "#d9a8ea", deep: "#341a4a" }),
  NIGHT = fabric("silk", "#2b2a66", { light: "#8c90e0", deep: "#14133a" }),
  GOLD = fabric("silk", "#edbb4e", { light: "#fff2b8", deep: "#8f5c1a" });
/** Seen where the coat falls open: a few stars, small and still. */
const STARS: readonly (readonly [u: number, v: number, r: number])[] = [
  [-0.2, 124, 1.2],
  [0.16, 128, 1.7],
  [-0.1, 134, 1.4],
  [-0.24, 149, 1.7],
  [0.14, 151, 1.3],
  [-0.04, 157, 1.8],
  [0.3, 159, 1.4],
  [-0.34, 161, 1.2],
];
const lining = (on: Drape, dir: RedesignView) =>
  dir === "up"
    ? ""
    : STARS.map(([u, v, r]) => {
        const { x, y } = on.spot((dir === "left" ? -0.5 : 0) + u, v);
        return dot(x, y, r, r, "#ffe9a8");
      }).join("");
const buckle =
  dot(0, 0, 5.6, 5.2, INK) +
  dot(0, 0, 4.3, 3.9, GOLD.base) +
  dot(0, 0, 2.2, 2, PLUM.deep);
const coat = (k: Kit, dir: RedesignView) => {
  const on = GOWN.on[sideOf(dir)];
  return (
    garment(k, dir, {
      cut: GOWN,
      cloth: NIGHT,
      ink: INK,
      folds: [],
      sewnOn: () => lining(on, dir),
    }) +
    openVest(k, dir, on, {
      cloth: PLUM,
      hem: 163,
      gap: [0.26, 0.44],
      edge: GOLD.base,
      sewnOn: () =>
        [-0.8, 0.8]
          .map((u) => line(lineDown(on, u), PLUM.deep, 1.4, 0.7))
          .join(""),
    }) +
    k.cut(
      belt(on, dir, { v: 141, wide: 5.2, leather: GOLD, ink: INK, buckle }),
      GOWN.shape[sideOf(dir)],
    ) +
    standCollar(k, dir, {
      cloth: PLUM,
      lining: NIGHT.base,
      tall: 9,
      edge: GOLD.base,
    })
  );
};
const lineDown = (on: Drape, u: number) =>
  on
    .down(u, 144, 162)
    .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
    .join("");
const CIRCLET: TiltedRing = {
  head: "mystowl",
  brow: 66,
  nape: 72,
  tall: 3.8,
  thick: 0.5,
};
/** One plain drop of amethyst in a gold setting. */
const gem = (k: Kit) =>
  softGlow(
    k,
    { at: [0, -2], r: 17, color: "#d9b0ff" },
    path(
      "M0 -13.4L7.4 -3Q7 5.6 0 7.4Q-7 5.6 -7.4 -3Z",
      GOLD.base,
      ' stroke-linejoin="round"',
    ) +
      path(
        "M0 -9.4L4.6 -2.2Q4.2 3.4 0 4.6Q-4.2 3.4 -4.6 -2.2Z",
        k.linear(
          "gem",
          [-4, -8, 4, 5],
          [
            [0, "#fbeeff"],
            [0.5, "#c890ff"],
            [1, "#7a3ccc"],
          ],
        ),
        ' stroke="none"',
      ) +
      line("M-2.2 -2.4L0 -6", "#ffffff", 1.4),
  );
const circlet = (k: Kit, dir: RedesignView) =>
  headband(k, dir, CIRCLET, GOLD) +
  (dir === "left"
    ? edgeOn(bandFrontEnd(CIRCLET), {
        shape: "M0 -13.4L7.4 -3Q7 5.6 0 7.4Q-7 5.6 -7.4 -3Z",
        wall: GOLD.deep,
        face: gem(k),
        deep: 2,
        wide: 0.5,
      })
    : standingRound(
        dir,
        CIRCLET,
        dir === "up" ? [] : [{ art: gem(k), u: 0 }],
        0,
      ));
const CAPS = {
  cloth: PLUM,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) => line(hem, GOLD.deep, 6) + line(hem, GOLD.base, 3.8),
} as const;

/**
 * Mystowl "Third Eye": the squad's seer, in a long plum coat lined with a
 * night of stars, one amethyst alight on a gold circlet.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => ({
    wings: { over: wingCaps(dir, CAPS) },
    body: { over: (k) => coat(k, dir) },
    flame: { keep: "", over: (k) => circlet(k, dir) },
  }),
};
