import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { crossedFront } from "../../crossed-front";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade, seam, stitches } from "../../folds";
import { withTailRoom } from "../../tail-room";
import type { Kit } from "../../types";
import { BAND, BLUE, INK, PIPING, SHADE, THREAD } from "./cloth";
import { hemClouds } from "./clouds";

/**
 * The practice jacket (võ phục): no buttons, the front on the wearer's left
 * laid over the other and tied in by a belt (belt.ts), an open neck edged with
 * a band sewn through in rows, slit at both hips.
 */
export const CUT: Record<"front" | "side", string> = {
  front:
    "M86 108Q79 112 74.6 120.6Q70.6 132 71 146Q69 155 65.6 164Q82 169.4 100 169.4Q118 169.4 134.4 164Q131 155 129 146Q129.4 132 125.4 120.6Q121 112 114 108Z",
  side: "M90 108Q81 112 77 121.6Q73.4 134 74 146Q71.8 155 68.4 164Q84 169.6 101 169.6Q118 169.4 133.6 163.6Q130 155 128 146Q128 130 122.6 120.6Q118.6 112 112 108Z",
};
export const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [112, 80, 120, 4],
    [122, 74, 126, 5],
    [146, 71, 129, 6],
    [164, 65.6, 134.4, 5.4],
  ]),
  side: drape([
    [112, 82, 117, 4],
    [122, 77, 123.2, 5],
    [146, 74, 128, 6],
    [164, 68.4, 133.6, 5.8],
  ]),
};
/** The hip slits: how far up they open, and where they are. */
const SLIT_TOP = 154;

type Folds = readonly (readonly [readonly Pt[], number, number])[];
/** Pulled in by the belt: short folds out of it, above and below. */
export const FOLDS: Record<RedesignView, Folds> = {
  down: [
    [
      [
        [121, 126],
        [117, 136],
        [116, 145],
      ],
      8,
      0.6,
    ],
    [
      [
        [86, 152],
        [83, 160],
        [80, 171],
      ],
      6,
      0.6,
    ],
    [
      [
        [115, 152],
        [118, 160],
        [122, 171],
      ],
      6,
      0.6,
    ],
  ],
  left: [
    [
      [
        [112, 128],
        [112, 137],
        [115, 145],
      ],
      8,
      0.55,
    ],
    [
      [
        [90, 152],
        [88, 160],
        [86, 171],
      ],
      6,
      0.55,
    ],
    [
      [
        [112, 152],
        [114, 160],
        [118, 171],
      ],
      6,
      0.55,
    ],
  ],
  up: [
    [
      [
        [83, 126],
        [86, 136],
        [84, 145],
      ],
      7,
      0.6,
    ],
    [
      [
        [117, 126],
        [113, 136],
        [115, 145],
      ],
      8,
      0.65,
    ],
    [
      [
        [88, 152],
        [85, 160],
        [83, 171],
      ],
      6,
      0.55,
    ],
    [
      [
        [112, 152],
        [115, 160],
        [118, 171],
      ],
      6,
      0.6,
    ],
  ],
};

/** Its band is piped along both edges, and sewn through in rows. */
const crossing = (k: Kit, dir: "down" | "left") =>
  crossedFront(k, dir, {
    // Its own white chest.
    neck: "#e9ecf5",
    shade: INK,
    band: {
      cloth: BAND,
      on: BLUE,
      worked: (lineAt) =>
        [-0.5, 0.5].map((at) => line(lineAt(at), PIPING, 0.9)).join("") +
        [-0.2, 0.2]
          .map((at) => stitches(lineAt(at), THREAD, 0.7, 1.8))
          .join(""),
    },
  });

/** A slit at the hip: the cloth open over its dark inside. */
const slit = (on: Drape, u: number) => {
  const run = on.down(u, SLIT_TOP, 167),
    [[x, y]] = run,
    [fx, fy] = run[run.length - 1],
    lean = u < 0 ? -1 : 1;
  return flat(
    `M${x} ${y}L${fx + lean * 2.6} ${fy + 4}L${fx - lean * 1.4} ${fy + 4}Z`,
    BLUE.deep,
  );
};
/** The hem turned up and sewn twice, the way work clothes are. */
const hemRows = (on: Drape, foot: number) =>
  line(on.level(foot - 4.2), BLUE.deep, 1, 0.55) +
  [foot - 3.2, foot - 1.6]
    .map((v) => stitches(on.level(v), THREAD, 0.7, 1.8))
    .join("");
/** Twill: fine slanting ribs, seen only near by. */
const twill = (on: Drape, { deep }: Fabric) =>
  Array.from({ length: 13 }, (_, i) => {
    const u = -0.84 + i * 0.14;
    return line(smooth(on.down(u, 148, 166, 3), false), deep, 0.5, 0.16);
  }).join("");

const whole = (k: Kit, dir: RedesignView) => {
  const view = dir === "left" ? "side" : "front",
    cut = CUT[view],
    on = ROUND[view];
  const fill = clothFill(k, "jacket", BLUE, [72, 122, 131, 146]);
  const folds =
    twill(on, BLUE) +
    FOLDS[dir]
      .map(([points, width, depth], i) =>
        fold(k, `f${i}`, points, width, BLUE, { depth }),
      )
      .join("") +
    fading(k, "far", on.down(0.99, 114, 167), 12, BLUE.deep, 0.55, true);
  const sewnOn =
    hemClouds(on) +
    hemRows(on, 164) +
    slit(on, dir === "left" ? 0.22 : -0.8) +
    (dir === "left" ? "" : slit(on, 0.8)) +
    (dir === "up"
      ? // The yoke across the shoulders, and the band round the neck.
        seam(on.along(125, -0.96, 0.96), BLUE, 1.2) +
        stitches(on.level(126.8, -0.96, 0.96), THREAD, 0.7, 1.8)
      : crossing(k, dir));
  return view === "side"
    ? k.form(cut, fill, folds + sewnOn + headShade(k, BLUE, SHADE))
    : bodice(k, cut, fill, folds, {
        fabric: BLUE,
        ink: INK,
        sewnOn,
        shade: SHADE,
      });
};

/** Its back below the belt, open round the tail. */
const VENT: readonly Pt[] = [
  [81.4, 172],
  [85, 161.4],
  [90.4, 158],
  [99, 157],
  [106.4, 158.6],
  [111.4, 162.6],
  [114.6, 172],
];
export const jacket = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? withTailRoom(k, whole(k, dir), {
        shape: CUT.front,
        edge: VENT,
        cloth: BLUE,
        turned: { base: BLUE.base, light: THREAD },
      })
    : whole(k, dir);
