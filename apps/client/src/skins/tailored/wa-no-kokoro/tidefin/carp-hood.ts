import {
  dot,
  group,
  line,
  mirrored,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading, fold } from "../../folds";
import type { Kit } from "../../types";
import { carpScales } from "../patterns";
import { BAMBOO, CARP, INK, SCALE } from "./cloth";

/**
 * The hood: a carp streamer (koinobori) drawn over the head, the bamboo hoop
 * that holds its mouth open lying round the brow, its eyes above, its fin
 * along the crown and its tail hanging down behind.
 */
const BODY: Record<RedesignView, string> = {
  down: "M56.4 84Q56 62 71 51Q84 42.6 100 42.6Q116 42.6 129 51Q144 62 143.6 84Q124 66.6 100 66.6Q76 66.6 56.4 84Z",
  left: "M61 75Q60 58 73 49.6Q87 41.6 104 43.6Q126 47 137 64Q144.6 77 141.6 97Q135 84 118 75Q92 63 61 75Z",
  up: "M55.6 86Q55 62 71 51Q84 42.6 100 42.6Q116 42.6 129 51Q145 62 144.4 86Q138 101 124 105Q112 108.4 100 108.4Q88 108.4 76 105Q62 101 55.6 86Z",
};
/** The hoop's run, round the brow. */
const HOOP: Partial<Record<RedesignView, readonly Pt[]>> = {
  down: [
    [57, 82.6],
    [76, 69.6],
    [100, 65.4],
    [124, 69.6],
    [143, 82.6],
  ],
  left: [
    [61.4, 74.6],
    [84, 68.6],
    [107, 70.4],
    [127, 80],
    [141, 95],
  ],
};
const hoop = (run: readonly Pt[]) => {
  const d = smooth(run, false);
  return (
    line(d, INK, 8.4) +
    line(d, BAMBOO.base, 5) +
    line(
      smooth(
        run.map(([x, y]): Pt => [x, y - 1.2]),
        false,
      ),
      BAMBOO.lit,
      1.5,
    ) +
    // The cloth is laced to it.
    `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="1.8 9" stroke-linecap="butt"/>`
  );
};
const eye = ([x, y]: Pt, narrow = 1, look = 0) =>
  group(
    path(
      "M-9.6 0A9.6 9.6 0 1 0 9.6 0A9.6 9.6 0 1 0 -9.6 0Z",
      "#ffffff",
      ` stroke="${INK}" stroke-width="2"`,
    ) +
      dot(look, 0.6, 6.4, 6.4, "#ffce4a") +
      dot(look, 0.6, 4.6, 4.6, "#1d1a2e") +
      dot(look - 1.5, -1.2, 1.6, 1.6, "#ffffff"),
    `translate(${x} ${y}) scale(${narrow} 1)`,
  );
const rays = (d: string) => line(d, SCALE, 1.4, 0.95);
/** The fin along the crown, seen end on or from the side. */
const FIN: Record<RedesignView, readonly [shape: string, rays: string]> = {
  down: [
    "M94 45.6Q93 35 100 27Q107 35 106 45.6Q100 47.6 94 45.6Z",
    "M100 44V32",
  ],
  left: [
    "M88 46Q91 32 107 29Q119 28.6 125 36Q121 41 123.4 53Q106 42 88 46Z",
    "M96 44Q98 37 105 33M106 44Q108 37 113.6 32.6M115 47Q115.6 40 120 35",
  ],
  up: ["M94 45.6Q93 35 100 27Q107 35 106 45.6Q100 47.6 94 45.6Z", "M100 44V32"],
};
const fin = (k: Kit, dir: RedesignView) => {
  const [shape, ribs] = FIN[dir];
  return k.form(
    shape,
    clothFill(k, "fin", CARP, [92, 28, 116, 48]),
    rays(ribs),
  );
};
/** Its tail: the cloth narrows, then spreads in two lobes. */
const TAIL: Record<
  "left" | "up",
  { cloth: string; ribs: string; run: readonly Pt[] }
> = {
  up: {
    cloth:
      "M86 84Q90 100 93.4 111Q88 121 80.6 129.6Q91 132.6 100 124.6Q109 132.6 119.4 129.6Q112 121 106.6 111Q110 100 114 84Q100 78 86 84Z",
    ribs: "M95 113Q91 121 86 127M105 113Q109 121 114 127M98 114Q97.4 119 95 124M102 114Q102.6 119 105 124",
    run: [
      [106, 86],
      [103, 100],
      [101.6, 114],
    ],
  },
  left: {
    cloth:
      "M131 58Q143 62 149 74Q151.6 80 151.4 86Q157 92 166.4 94Q162 100 155.6 100.6Q153.6 107 146.6 110.6Q143.4 100 144.6 89Q142 80 134 76Z",
    ribs: "M150 88Q155 94 161.6 95.6M149 90Q150.4 96 153.4 99.6M147.4 91Q146.4 99 148 106",
    run: [
      [139, 62],
      [146.6, 74],
      [148, 88],
    ],
  },
};
const tail = (k: Kit, dir: "left" | "up") => {
  const { cloth, ribs, run } = TAIL[dir];
  return k.form(
    cloth,
    clothFill(
      k,
      "tail",
      CARP,
      dir === "up" ? [84, 88, 116, 126] : [136, 62, 158, 104],
    ),
    line(
      carpScales(dir === "up" ? [80, 82, 120, 108] : [128, 58, 156, 84], 8),
      SCALE,
      1.1,
      0.9,
    ) +
      rays(ribs) +
      fold(k, "tailfold", run, 6, CARP, { depth: 0.55 }),
  );
};
export const hood = (dir: RedesignView) => (k: Kit) => {
  const run = HOOP[dir];
  return (
    fin(k, dir) +
    (dir === "left" ? tail(k, dir) : "") +
    k.form(
      BODY[dir],
      clothFill(k, "hood", CARP, [66, 46, 134, 84]),
      line(
        carpScales(
          dir === "left"
            ? [92, 44, 148, 100]
            : [52, dir === "up" ? 56 : 44, 148, dir === "up" ? 108 : 64],
          10,
        ),
        SCALE,
        1.3,
        0.9,
      ) +
        // Behind the eyes a carp's gill cover is plain.
        (dir === "left"
          ? path("M56 80V40H86Q98 52 92 70Z", CARP.base, ' stroke="none"') +
            line("M86 42Q98 54 92 69", INK, 1.7, 0.75)
          : "") +
        fading(
          k,
          "hoodfar",
          dir === "left"
            ? [
                [139, 62],
                [143, 78],
                [142, 98],
              ]
            : [
                [131, 50],
                [144, 66],
                [144.6, 90],
              ],
          -14,
          CARP.deep,
          0.6,
          true,
        ),
    ) +
    (run ? hoop(run) : "") +
    (dir === "down"
      ? eye([73.6, 55], 1, 0.8) + mirrored(eye([73.6, 55], 1, 0.8))
      : dir === "left"
        ? eye([76.6, 55.6], 0.92, -1)
        : tail(k, dir))
  );
};
