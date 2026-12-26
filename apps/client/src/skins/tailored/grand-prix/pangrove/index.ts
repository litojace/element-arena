import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { hungFromPaw } from "../../alma-mexicana/held";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { capPlaces } from "../../stars-stripes/props/close-cap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { raceSuit, SUIT, zipFlap } from "../props/race-suit";

const INK = "#21492a";
const GREEN = fabric("cotton", "#1f7a3a", {
    light: "#86d08a",
    deep: "#0f4424",
  }),
  YELLOW = fabric("cotton", "#ffd23f", { light: "#fff3b0", deep: "#c98a12" });
const PAW = {
  fur: { lit: "#e3f4c2", mid: "#84cf66", deep: "#6aac56", ink: INK },
  claws: "#fbf1d6",
};

const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: GREEN,
    ink: INK,
    ease: [2.8, 3.4, 3.6],
    cuff: { fabric: YELLOW, share: 0.2, line: YELLOW.deep },
  },
  {
    front,
    side,
    long: 0.56,
    // The elbow out, so that the can hangs clear of the leg and the ground.
    out: {
      front: {
        spine: [
          [112, 119.6, 6.2],
          [125, 121, 7.2],
          [136.6, 124.4, 6.4],
          [142.6, 131.4, 4.6],
        ],
        wrist: 1,
      },
      side: {
        spine: [
          [88, 120, 6.2],
          [77, 121, 6.8],
          [66.6, 124.4, 6.2],
          [60.4, 131.4, 4.6],
        ],
        wrist: 1,
      },
    },
  },
);

/** A tow rope wound over one shoulder and under the other arm. */
const TURNS = [-6, 0, 6];
const rope = (on: Drape, dir: RedesignView) => {
  // From the front it goes over the shoulder on the viewer's right.
  const [from, to] =
    dir === "left" ? [0.1, -1] : dir === "up" ? [-0.6, 1] : [0.6, -1];
  const run = (dv: number) =>
    smooth(
      Array.from({ length: 7 }, (_, i): Pt => {
        const t = i / 6;
        const { x, y } = on.spot(from + (to - from) * t, 108 + 38 * t + dv);
        return [x, y];
      }),
      false,
    );
  const strands = TURNS.map((dv) => {
    const d = run(dv);
    return (
      line(d, INK, 7.4) +
      line(d, YELLOW.base, 5) +
      `<path d="${d}" fill="none" stroke="${YELLOW.deep}" stroke-width="5" stroke-dasharray="1.2 3.4" opacity=".8"/>` +
      line(d, YELLOW.light, 1.1, 0.8)
    );
  }).join("");
  const t = dir === "left" ? 0.42 : 0.7,
    lean = dir === "up" ? -58 : 58;
  // Its own end wound round the turns, to hold them.
  const whipping = [-3.6, 0, 3.6]
    .map(
      (x) =>
        line(`M${x} -11V11`, INK, 4.8) +
        line(`M${x} -10.4V10.4`, "#ff8f3c", 2.8),
    )
    .join("");
  return (
    strands +
    sewn(
      `<g transform="rotate(${lean - 90 + 60})">${whipping}</g>`,
      on.spot(from + (to - from) * t, 108 + 38 * t),
    )
  );
};
const suit = (k: Kit, dir: RedesignView) => {
  const on = SUIT.on[dir === "left" ? "side" : "front"];
  return raceSuit(k, dir, {
    cloth: GREEN,
    collar: YELLOW,
    ink: INK,
    sewnOn: () => zipFlap(on, dir, GREEN) + rope(on, dir),
  });
};

/** A can of fuel for the long way through, held by its handle at (0, 0). */
const can = (k: Kit) => {
  const shell =
    "M-11.4 5H8.4L13 10V26Q13 28.6 10.4 28.6H-11Q-13.6 28.6 -13.6 26V7.4Q-13.6 5 -11.4 5Z";
  return (
    // The line round the knuckles that close over it.
    flat("M-7.6 0V-7Q-6 -10.2 0 -10.2Q6 -10.2 7.6 -7V0Z", INK) +
    line("M-7.4 6V0H5.4V6", INK, 7) +
    line("M-7.4 6V0H5.4V6", YELLOW.deep, 3.8) +
    // Its spout, screwed down.
    path(
      "M7.6 3.4L12.4 1L16.6 7.4L12 10.4Z",
      "#ff8f3c",
      ' stroke-width="1.8"',
    ) +
    k.form(
      shell,
      k.linear(
        "can",
        [-13, 6, 13, 28],
        [
          [0, "#fff0a0"],
          [0.4, YELLOW.base],
          [1, "#d9930f"],
        ],
      ),
      line("M-8.6 11L7.6 23.6M7.6 11L-8.6 23.6", YELLOW.deep, 3.4) +
        line("M-8.6 10L7.6 22.6M7.6 10L-8.6 22.6", "#fff3b0", 1.2, 0.9) +
        line("M-11 8.6V24", "#ffffff", 1.7, 0.8) +
        // Mud from the road.
        flat(
          "M-14 24Q-9 22.4 -5 25.4Q1 23 6 25.6Q10 23.4 14 25V30H-14Z",
          "#7a5a2c",
          0.85,
        ) +
        dot(9.6, 20.4, 1, 1, "#7a5a2c") +
        dot(-9.6, 20.8, 0.9, 0.9, "#7a5a2c"),
    )
  );
};
const carried = hungFromPaw("can", PAW, can, {
  down: { at: [56, 142], wrist: [60.6, 130] },
  left: { at: [58, 142], wrist: [62.6, 130] },
  up: { at: [144, 142], wrist: [139.4, 130] },
});

/** A sweatband, and one big leaf tucked in it against the sun. */
const BAND = {
  head: "pangrove",
  cloth: YELLOW,
  brow: 66,
  nape: 74,
  top: 50,
  past: 0.4,
} as const;
const LEAF: Record<RedesignView, string> = {
  down: "translate(124 65) rotate(24)",
  left: "translate(112 67) rotate(30)",
  up: "translate(76 68) rotate(-24)",
};
const sweatband = (k: Kit, dir: RedesignView) => {
  const { edge, middle } = capPlaces(dir, BAND);
  /** Cut square where it goes round the head, a little short of its ink. */
  const band = (color: string, wide: number, share: number) =>
    `<path d="${smooth(
      edge.map(([x, y]): Pt => [
        middle + (x - middle) * share - (dir === "left" ? 1.6 : 0),
        y,
      ]),
      false,
    )}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="butt"/>`;
  return (
    group(
      k.form(
        "M0 4Q-13 -8 -9 -22Q-6 -31 2 -37Q11 -29 12 -18Q12 -6 0 4Z",
        k.linear(
          "leaf",
          [-9, -30, 11, 0],
          [
            [0, "#d6f29a"],
            [0.5, "#84cf66"],
            [1, "#3f9350"],
          ],
        ),
        line(
          "M0 2Q3 -16 2 -33M1.6 -9L-5 -14M2 -17L-4.4 -23M1.6 -9L8 -13M2 -17L8.4 -22",
          "#2f7a42",
          1.5,
        ),
      ),
      LEAF[dir],
    ) +
    band(INK, 11, 0.98) +
    band(YELLOW.base, 8, 0.95) +
    band(YELLOW.light, 1.6, 0.95)
  );
};

/**
 * Pangrove "Jungle Rally": where the road ends it goes on, with a tow rope and
 * a spare can for whoever is stuck.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, GREEN, true),
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => suit(k, dir) },
      head: { over: (k) => sweatband(k, dir) },
    };
  },
};
