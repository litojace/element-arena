import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { seam } from "../../folds";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { FLANKS, panel } from "../props/suit";
import { BRASS, INK, NAVY, STRAP } from "./cloth";
import { sightingBand } from "./sighting-lens";

const SCARF = fabric("silk", "#e0383c", { light: "#ffaa9c", deep: "#7e1424" });
const buckle =
  path(
    "M-5 -4.2H5V4.2H-5Z",
    BRASS.base,
    ` stroke="${INK}" stroke-width="1.7"`,
  ) + line("M-2 0H2", STRAP.deep, 2);
const pouch =
  path(
    "M-6 -5H6V5.4Q0 8 -6 5.4Z",
    STRAP.base,
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  path(
    "M-6.6 -6H6.6V-1Q0 2 -6.6 -1Z",
    STRAP.light,
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  dot(0, -1, 1.5, 1.5, BRASS.base);
const vest = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: NAVY,
    ink: INK,
    folds: [],
    backSeam: true,
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        FLANKS[dir]
          .map((side) => {
            const cut = panel(on, side, [112, 164]);
            return path(cut, NAVY.deep, ' stroke="none" opacity=".55"');
          })
          .join("") +
        (dir === "up"
          ? ""
          : seam(on.down(c, 118, 146), NAVY, 1.6) +
            [126, 135]
              .map((v) => {
                const { x, y } = on.spot(c + 0.1, v);
                return (
                  dot(x, y, 2.5, 2.5, INK) + dot(x, y, 1.6, 1.6, BRASS.base)
                );
              })
              .join("")) +
        belt(on, dir, { v: 148, wide: 5.6, leather: STRAP, ink: INK, buckle }) +
        (dir === "down"
          ? [-0.6, 0.6].map((u) => sewn(pouch, on.spot(u, 150), 0.92)).join("")
          : "")
      );
    },
  });
/** Wound once round the neck, one end down the front. */
const WOUND: Record<RedesignView, string> = {
  down: "M68 109Q84 116 100 116.6Q116 116 132 109Q135 118 128 122Q114 129 100 129Q86 129 72 122Q65 118 68 109Z",
  left: "M71 110Q86 117 101 116.6Q117 115 129 107Q133 115 127 120Q114 128 99 128.6Q84 128 75 122Q69 117 71 110Z",
  up: "M69 111Q84 118 100 118.6Q116 118 131 111Q134 119 128 122.4Q114 128.6 100 128.6Q86 128.6 72 122.4Q66 119 69 111Z",
};
const CREASE: Record<RedesignView, string> = {
  down: "M73 117Q100 127 127 117",
  left: "M76 117Q100 126 126 114.6",
  up: "M73 118Q100 127 127 118",
};
const END: Record<"down" | "left", string> = {
  down: "M80 121L74 143L85.6 146L92 125Z",
  left: "M80 121L73 142L83 145.4L90 125Z",
};
const scarf = (k: Kit, dir: RedesignView) =>
  (dir === "up"
    ? ""
    : k.form(
        END[dir],
        clothFill(k, "end", SCARF, [74, 122, 92, 144]),
        line(
          dir === "down" ? "M72 138.4L90 142.6" : "M71 137.6L88 142",
          "#fff1e0",
          2.2,
        ),
      )) +
  k.form(
    WOUND[dir],
    clothFill(k, "scarf", SCARF, [72, 112, 128, 126]),
    line(CREASE[dir], SCARF.deep, 1.6, 0.75),
  );

/**
 * Halcyra "Skysight": the lookout above the clouds, in a navy flight vest and
 * a red scarf, a sighting lens turned up on its band.
 */
export const HALCYRA: TailoredCostume = {
  dress: ({ dir }) => ({
    body: { over: (k) => vest(k, dir) + (dir === "up" ? "" : scarf(k, dir)) },
    // From behind it lies over the roots of the wings.
    ...(dir === "up" && { wings: { over: (k: Kit) => scarf(k, dir) } }),
    flame: { keep: "", over: (k) => sightingBand(k, dir) },
  }),
};
