import {
  dot,
  flat,
  group,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { BLOUSE, garment, sideOf } from "../garment";
import { ribbons } from "../props/embroidery";
import { dahlia, marigold, ROSE, SCARLET, SUN, WHITE } from "../props/flowers";
import { wreath } from "../props/wreath";
import { skirt } from "../skirt";

const INK = "#4a1030";
const YELLOW = fabric("cotton", "#ffc62e", {
  light: "#fff2a0",
  deep: "#c06a12",
});
const RIBBONS = ["#e0283f", "#ffffff", "#1fa67a", "#ffffff", "#3a5fd8"];

/** The ruffle round the shoulders (olán), its ribbons sewn round. */
const RUFFLE = {
  front:
    "M80 108Q66 114 62 129Q66 135 73 132Q80 139 88 134Q94 141 100 137Q106 141 112 134Q120 139 127 132Q134 135 138 129Q134 114 120 108Z",
  side: "M84 108Q74 114 69 128Q73 135 80 132Q86 139 94 134Q101 140 108 134Q117 137 126 128Q124 114 114 108Z",
} as const;
const ruffle = (k: Kit, on: Drape, dir: RedesignView) =>
  k.form(
    RUFFLE[sideOf(dir)],
    clothFill(k, "ruffle", YELLOW, [66, 110, 134, 134]),
    ribbons(on, 121, ["#e0283f", "#ffffff", "#1fa67a"], 2.2) +
      flat("M50 100H150V114H50Z", YELLOW.deep, 0.45) +
      line(
        "M73 132V124M88 134V126M112 134V126M127 132V124",
        YELLOW.deep,
        1.2,
        0.7,
      ),
  );
const dress = (k: Kit, dir: RedesignView) => {
  const on = BLOUSE.on[sideOf(dir)];
  return (
    skirt(k, dir, {
      cloth: YELLOW,
      hem: 164,
      flare: 12,
      sewnOn: (_, round) =>
        ribbons(round, 151.6, RIBBONS, 2.5) +
        line(round.level(165), "#e0283f", 2),
    }) +
    garment(k, dir, { cut: BLOUSE, cloth: YELLOW, ink: INK, backSeam: true }) +
    line(on.level(142), INK, 6.6) +
    line(on.level(142), "#e0283f", 4.6) +
    line(on.level(141), "#ff9a8c", 0.9) +
    ruffle(k, on, dir)
  );
};
/** A corner of the skirt held out in the wing, as in the dance. */
const HELD = {
  front: {
    shape:
      "M118 140Q132 135 146 140Q154 150 157 163Q150 169 144 165Q137 172 130 166Q123 170 117 163Q115 151 118 140Z",
    hem: "M157 163Q150 169 144 165Q137 172 130 166Q123 170 117 163",
  },
  side: {
    shape:
      "M100 143Q116 136 132 143Q142 151 148 161Q142 168 135 164Q128 171 120 165Q112 169 104 162Q99 152 100 143Z",
    hem: "M148 161Q142 168 135 164Q128 171 120 165Q112 169 104 162",
  },
} as const;
const corner = (k: Kit, name: string, view: "front" | "side") => {
  const { shape, hem } = HELD[view],
    x = view === "side" ? -12 : 0;
  const up = (by: number, color: string, wide = 2.4) =>
    `<g transform="translate(0 ${-by})">${line(hem, color, wide)}</g>`;
  return k.form(
    shape,
    clothFill(k, name, YELLOW, [118 + x, 140, 156 + x, 166]),
    [-6, 4, 14]
      .map((dx, i) =>
        fold(
          k,
          `${name}${i}`,
          [
            [130 + x + dx * 0.6, 140],
            [131 + x + dx, 152],
            [130 + x + dx * 1.5, 170],
          ],
          5,
          YELLOW,
          { depth: 0.6 },
        ),
      )
      .join("") +
      up(1, "#e0283f") +
      up(4.4, "#ffffff") +
      up(6.8, "#1fa67a") +
      up(9.2, "#ffffff") +
      up(11.6, "#3a5fd8"),
  );
};
const wings = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => corner(k, "corner", "side") } }
    : dir === "down"
      ? {
          armR: { over: (k) => corner(k, "cornerr", "front") },
          armL: { over: (k) => mirrored(corner(k, "cornerl", "front")) },
        }
      : {
          wings: {
            over: (k) =>
              corner(k, "cornerr", "front") +
              mirrored(corner(k, "cornerl", "front")),
          },
        };
/** Two braids bound in ribbon, each ending in a bow. */
const braid = (x: number, y: number, long: number, way: 1 | -1) => {
  const turns = Array.from({ length: long }, (_, i) => {
    const at = y + i * 6.4,
      out = x + way * Math.sin(i * 0.5) * 2;
    // Two strands crossing, one of hair-red wool and one of ribbon.
    const strand = (way2: 1 | -1, color: string) =>
      group(
        dot(0, 0, 3.9, 6, INK) +
          dot(0, 0, 2.6, 4.7, color) +
          line("M-.6 -3V2", "#ffffff", 0.8, 0.5),
        `translate(${(out + way2 * 2.3).toFixed(1)} ${at}) rotate(${way2 * 34})`,
      );
    return strand(1, "#e0283f") + strand(-1, "#ffc62e");
  }).join("");
  const foot = y + long * 6.4 - 1,
    bx = x + way * Math.sin(long * 0.5) * 2;
  const bow = `M${bx} ${foot}Q${bx - 7} ${foot - 6} ${bx - 9} ${foot}Q${bx - 7} ${foot + 6} ${bx} ${foot}Q${bx + 7} ${foot + 6} ${bx + 9} ${foot}Q${bx + 7} ${foot - 6} ${bx} ${foot}Z`;
  return (
    turns +
    line(bow, INK, 3.4) +
    flat(bow, "#1fa67a") +
    dot(bx, foot, 1.8, 1.8, "#ffffff")
  );
};
const braids = (dir: RedesignView) =>
  dir === "left"
    ? braid(124, 74, 6, 1)
    : braid(53.6, 78, 5, -1) + braid(146.4, 78, 5, 1);

/**
 * Halcyra "Folklórico": a dancer of the jarabe in a Jalisco dress, its
 * ribboned skirt spread in both wings.
 */
export const HALCYRA: TailoredCostume = {
  dress: ({ dir }) => ({
    ...wings(dir),
    body: { over: (k) => dress(k, dir) },
    head: {
      over: (k) =>
        // From the wreath, down behind the cheek.
        `<g data-headdress="1">${braids(dir)}</g>` +
        wreath(dir, {
          ring: { head: "halcyra", brow: 67, nape: 72, tall: 6, thick: 1 },
          ink: INK,
          green: "#2f8a55",
          flowers: [
            dahlia(k, SCARLET),
            marigold(k, SUN),
            dahlia(k, WHITE),
            marigold(k, ROSE),
          ],
          size: 0.76,
        }),
    },
  }),
};
