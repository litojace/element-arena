import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf } from "../../alma-mexicana/garment";
import { clothFill, fabric } from "../../fabric";
import { fading, headShade } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { ringEdges } from "../../props/tilted-ring";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { raceSuit, SUIT } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#123e58";
const TEAL = fabric("hemp", "#0f8f96", { light: "#7fe6e0", deep: "#0a4a62" }),
  CORAL = fabric("cotton", "#ff7a59", { light: "#ffc4a0", deep: "#c23f38" }),
  WEB = "#fff4dc";

const LONG = 0.66;
const { front, side, far } = ARM_POSES.tidefin;
const sleeves = pairOfSleeves(
  {
    fabric: TEAL,
    ink: INK,
    ease: [1.8, 2, 1.8],
    crush: 0.5,
    cuff: { fabric: CORAL, share: 0.14, line: CORAL.light },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** The height of each pad of foam, and of the webbing drawn tight between them. */
const PADS = [122, 139, 154] as const,
  STRAPS = [131.4, 147.4] as const;
/** The life vest's edge, from an armhole down: it swells at each pad. */
const EDGES: Record<
  "front" | "side",
  { left: readonly Pt[]; right: readonly Pt[] }
> = {
  front: {
    left: [
      [75.4, 117],
      [71.4, 123.6],
      [69.6, 131],
      [65, 139],
      [68, 147.4],
      [66, 153],
      [71, 160],
    ],
    right: [
      [124.6, 117],
      [128.6, 123.6],
      [130.4, 131],
      [135, 139],
      [132, 147.4],
      [134, 153],
      [129, 160],
    ],
  },
  side: {
    left: [
      [78, 118],
      [73, 124],
      [72, 131],
      [67.4, 139],
      [70.6, 147.4],
      [68.4, 153],
      [73.4, 160],
    ],
    right: [
      [121, 117],
      [125.4, 123.6],
      [128.4, 131],
      [133.6, 139],
      [131.4, 147.4],
      [134, 153],
      [128.6, 160],
    ],
  },
};
/** Over the shoulders: open at the neck in front, whole behind. */
const NECK: Record<RedesignView, string> = {
  down: "L120 105Q113 121 100 123Q87 121 80 105Z",
  left: "L113 105Q105 118 94 119Q86 117 83 106Z",
  up: "L121 106Q100 118 79 106Z",
};
const vest = (k: Kit, dir: RedesignView) => {
  const side = sideOf(dir),
    on = SUIT.on[side],
    c = frontOf(dir),
    { left, right } = EDGES[side],
    [x0, y0] = left[left.length - 1],
    [x1, y1] = right[right.length - 1];
  const shape = `${smooth(left, false)}Q${(x0 + x1) / 2} ${y0 + 8} ${x1} ${y1}${smooth([...right].reverse(), false).replace(/^M\S+ [^C]+/, "")}${NECK[dir]}`;
  /** One pad: full of light above, turned under below. */
  const pad = (v: number) =>
    line(on.level(v - 3, -0.86, 0.7), CORAL.light, 3.6, 0.65) +
    line(on.level(v + 6), CORAL.deep, 5, 0.42);
  const strap = (v: number) => {
    const { x, y } = on.spot(c, v);
    const web = smooth(
      on.along(v).map(([px, py]): Pt => [100 + (px - 100) * 1.1, py]),
      false,
    );
    return (
      line(web, INK, 7) +
      line(web, WEB, 4.4) +
      line(web, "#c9a98a", 1, 0.8) +
      (dir === "up"
        ? ""
        : k.form(
            `M${x - 7} ${y - 5}H${x + 7}V${y + 5}H${x - 7}Z`,
            "#2a5876",
            line(`M${x - 7} ${y - 3}H${x + 7}`, "#8fd0ea", 2) +
              line(`M${x} ${y - 1}V${y + 4}`, INK, 1.4),
          ))
    );
  };
  return (
    k.form(
      shape,
      clothFill(k, "vest", CORAL, [68, 118, 134, 148]),
      PADS.map(pad).join("") +
        (dir === "up"
          ? ""
          : line(smooth(on.down(c, 116, 162), false), CORAL.deep, 2.6, 0.95)) +
        fading(k, "vfar", on.down(1, 110, 160), 12, CORAL.deep, 0.5, true) +
        headShade(k, CORAL, [106, 124]) +
        STRAPS.map(strap).join(""),
    ) + (dir === "up" ? loop() : "")
  );
};
/** The grab loop between the shoulders. */
const loop = () =>
  line("M91 119Q100 131 109 119", INK, 6) +
  line("M91 119Q100 131 109 119", WEB, 3.4);

/** One wide clear pane, against the spray, pushed up on its strap. */
const goggles = (k: Kit, dir: RedesignView) => {
  const round = ringEdges(
      { head: "tidefin", brow: 67, nape: 78, tall: 7, thick: 0.8 },
      dir,
    ),
    // Inside the head's own line, which the band goes on round behind.
    edges = (t: number) =>
      round(t).map(([x, y]): Pt => [100 + (x - 100) * 0.965, y]);
  const strap =
    path(
      `${smooth(edges(0), false)}${smooth([...edges(1)].reverse(), false).replace("M", "L")}Z`,
      CORAL.base,
    ) +
    line(smooth(edges(0.3).slice(1, -1) as Pt[], false), CORAL.light, 1.4, 0.9);
  if (dir === "up") return strap;
  const glass = (span: readonly [number, number, number, number]) =>
    k.linear("glass", span, [
      [0, "#eaffff"],
      [0.5, "#8fe9f0"],
      [1, "#2a9fb8"],
    ]);
  const shine = (x: number, y: number, r: number) =>
    softGlow(k, "pane", "#d8feff", [x, y, r], 1, 0.62);
  if (dir === "left") {
    const frame =
      "M58.6 64Q60 51 74 47.4Q86 45.6 92 51Q95 59 90 66.4Q76 66 66 70.6Q59.6 71.6 58.6 64Z";
    return (
      strap +
      shine(76, 58, 27) +
      k.form(frame, "#0c5f74", "") +
      flat(
        "M61.6 63.4Q63.6 54 75 50.8Q84 49.4 88.8 53Q91 58.6 87.6 63.4Q75 63.6 66 67.4Q62 68 61.6 63.4Z",
        glass([62, 50, 88, 68]),
      ) +
      line(
        "M66 62.4Q67.6 56.4 74 54M71 63Q72.6 58.6 77.4 56.4",
        "#ffffff",
        2,
        0.95,
      )
    );
  }
  const half =
    "M100 47.4Q122 46.6 131 53Q136.4 60 131.6 68.6Q124 73.6 113 70Q106 64.6 100 64.6";
  return (
    strap +
    shine(100, 58, 44) +
    path(
      `${half}Q94 64.6 87 70Q76 73.6 68.4 68.6Q63.6 60 69 53Q78 46.6 100 47.4Z`,
      "#0c5f74",
    ) +
    flat(
      "M100 50.8Q119 50.2 127.6 55.4Q131.4 60 128.4 65.8Q122.6 69 114.6 66.6Q107 61.2 100 61.2Q93 61.2 85.4 66.6Q77.4 69 71.6 65.8Q68.6 60 72.4 55.4Q81 50.2 100 50.8Z",
      glass([72, 50, 128, 70]),
    ) +
    line(
      "M76 62.6Q77.4 56.6 85 54.6M83 62Q85 57.8 90 56.2",
      "#ffffff",
      2,
      0.95,
    ) +
    dot(122, 62, 1.8, 1.8, "#ffffff", 0.9)
  );
};

/** Tidefin "Slipstream": a powerboat racer in a wetsuit and a fat life vest. */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [159, 163.4], longer: 3 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, TEAL),
      ...sleeves(view),
      body: {
        over: (k) =>
          raceSuit(k, dir, { cloth: TEAL, ink: INK, backSeam: true }) +
          vest(k, dir),
      },
      flame: { keep: "", over: (k) => goggles(k, dir) },
    };
  },
};
