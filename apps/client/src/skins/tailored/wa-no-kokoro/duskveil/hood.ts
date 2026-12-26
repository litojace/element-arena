import { DUSKVEIL_HOOD } from "../../../../champion-redesign/plush/duskveil";
import { flat, line, mirroredPath } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { keptFace, MOON, roundFace } from "../../wraith";
import { CREAM, INK, LACQUER, PAPER } from "./cloth";

/**
 * Its own hood as a paper lantern: thin paper over bamboo hoops, a lacquered
 * ring round the dark and another where the tip is gathered.
 */
const CUT: Record<RedesignView, string> = {
  down: DUSKVEIL_HOOD.front,
  up: mirroredPath(DUSKVEIL_HOOD.front),
  left: DUSKVEIL_HOOD.side,
};
/** The ring round the root of the tip. */
const GATHER: Record<RedesignView, string> = {
  down: "M82.6 42.6Q98 50.6 114.4 41L112.4 32.6Q100 39.4 89.6 34.6Z",
  up: "M117.4 42.6Q102 50.6 85.6 41L87.6 32.6Q100 39.4 110.4 34.6Z",
  left: "M76.6 45Q93 52 113.4 42.6L110.8 34Q98 40.4 84.4 36.6Z",
};
/** The hoops: how high, and how far each one sags where it turns to the viewer. */
const HOOPS = [51, 59, 67.6, 76.6, 85.8, 95, 104, 112.6];
const hoop = (y: number) =>
  `M44 ${(y - 1).toFixed(1)}Q100 ${(y + 1 + (y - 40) * 0.13).toFixed(1)} 156 ${(y - 1).toFixed(1)}`;
/** Between two hoops the paper swells: light above, shade in the crease. */
const ribbed = () =>
  HOOPS.map(
    (y) =>
      line(hoop(y - 2.2), PAPER.deep, 4, 0.16) +
      line(hoop(y), PAPER.deep, 1.5, 0.75) +
      line(hoop(y + 1.8), PAPER.light, 1.3, 0.55),
  ).join("");
const FAR: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [126, 46],
    [146, 76],
    [145, 116],
  ],
  up: [
    [126, 46],
    [146, 76],
    [145, 116],
  ],
  left: [
    [122, 46],
    [139, 80],
    [137, 116],
  ],
};
const lantern = (k: Kit, dir: RedesignView) =>
  k.form(
    CUT[dir],
    clothFill(k, "hood", PAPER, [62, 46, 138, 118]),
    // The light in it shines through where the paper is nearest.
    flat(
      "M30 0H170V130H30Z",
      k.radial(
        "within",
        [dir === "left" ? 84 : 100, 92, 48],
        [
          [0.3, "#ffd2b0", 0.6],
          [1, "#ff9d84", 0],
        ],
      ),
    ) +
      ribbed() +
      (dir === "up"
        ? flat(MOON, CREAM, 0.92) + line(MOON, PAPER.deep, 1.3)
        : "") +
      fading(k, "hoodfar", FAR[dir], 15, PAPER.deep, 0.55, true),
  );
const gather = (k: Kit, dir: RedesignView) =>
  k.form(
    GATHER[dir],
    LACQUER.base,
    flat(
      dir === "up"
        ? "M104 38.6Q109 38 112.6 36.6L113.4 38.8Q109 40.8 104 41.2Z"
        : "M87 38.6Q91 40.6 96 41L95.4 43.4Q90 42.8 86 40.8Z",
      LACQUER.lit,
      0.9,
    ),
  );
/** The ring round the dark, as at a lantern's mouth. */
const mouth = (side: boolean) => {
  const d = roundFace(side ? "side" : "front", 3);
  return (
    line(d, INK, 7) +
    line(d, LACQUER.base, 4) +
    line(
      side ? "M58.4 82.4Q64.6 69.4 77 68.4" : "M71.8 80.6Q80.6 68.6 98 68",
      LACQUER.lit,
      1.6,
      0.95,
    )
  );
};
export const hood = ({ dir }: TailorView): TailoredLayers => ({
  head: {
    keep: keptFace(dir),
    under: (k) => lantern(k, dir) + gather(k, dir),
    ...(dir !== "up" && { over: () => mouth(dir === "left") }),
  },
});
