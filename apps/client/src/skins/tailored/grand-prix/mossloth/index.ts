import {
  dot,
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ASIDE, stickInPaw } from "../../alma-mexicana/held";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { stitches } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { capPlaces } from "../../stars-stripes/props/close-cap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { raceSuit, SUIT } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#46351f";
const MINT = fabric("cotton", "#8fd0b0", { light: "#e0ffee", deep: "#4c8f74" }),
  PINK = fabric("cotton", "#ff8fbe", { light: "#ffe0ee", deep: "#c4538c" }),
  YELLOW = "#ffd84a";
const PAW = {
  fur: { lit: "#f2e5c8", mid: "#c0a47a", deep: "#a08762", ink: INK },
  claws: "#fbf1d6",
};

const { front, side } = ARM_POSES.mossloth;
const sleeves = sleevesPawOut(
  {
    fabric: MINT,
    ink: INK,
    ease: [2.6, 3.2, 3.8],
    cuff: { fabric: PINK, share: 0.18, line: PINK.deep },
  },
  { front, side, long: 0.58 },
);

/** Where the tabard's panels lie round the body; its sides are open. */
const PANELS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [[-0.68, 0.68]],
  left: [
    [-1, -0.14],
    [0.5, 1],
  ],
  up: [[-0.68, 0.68]],
};
const TABARD = 152;
const tabard = (on: Drape, dir: RedesignView) =>
  PANELS[dir]
    .map(([from, to]) => {
      const sides = [from, to]
        .filter((u) => Math.abs(u) < 1)
        .map((u) => smooth(on.down(u, 104, TABARD), false))
        .join("");
      const bar = (v: number) =>
        line(on.level(v, from, to), PINK.deep, 8) +
        line(on.level(v, from, to), "#fff7c8", 6) +
        line(on.level(v - 1, from, to), "#ffffff", 1.8);
      return (
        flat(on.band(100, TABARD, from, to), PINK.base) +
        bar(131) +
        bar(143) +
        line(sides + on.level(TABARD, from, to), INK, 5) +
        line(sides + on.level(TABARD, from, to), PINK.light, 2.4)
      );
    })
    .join("") +
  // The tapes that tie it at the side.
  (dir === "left"
    ? line(on.level(138, -0.14, 0.5), INK, 5) +
      line(on.level(138, -0.14, 0.5), PINK.base, 2.8)
    : "");
const coverall = (k: Kit, dir: RedesignView) =>
  raceSuit(k, dir, {
    cloth: MINT,
    collar: MINT,
    ink: INK,
    sewnOn: () => tabard(SUIT.on[dir === "left" ? "side" : "front"], dir),
  });

/** A snail: the sign for slow in any language. */
const snail =
  line("M-9 6.4H6Q9.6 6 9.6 1.4", INK, 5.2) +
  line("M-9 6.4H6Q9.6 6 9.6 1.4", "#8a5a2c", 2.8) +
  line("M9.4 1L8 -3.4M9.8 1L12.4 -2.8", INK, 1.5) +
  dot(-1.4, 0, 6.6, 6.6, INK) +
  dot(-1.4, 0, 5, 5, "#ff8fbe") +
  line("M-1.4 .4Q.8 -.6 .4 -2.2Q-1.6 -3.8 -3.6 -1.6Q-4.6 1.4 -1.8 3", INK, 1.4);
/** Yellow, on a pole of peeled wood, flying to the `way` side of it. */
const flag = (way: 1 | -1) =>
  stickInPaw(
    "flag",
    PAW,
    (k, long) => {
      const top = -long + 4;
      return (
        line(`M0 0V${-long}`, INK, 7.4) +
        line(`M0 -.4V${-long}`, "#d9a566", 4.4) +
        line(`M-1.1 -4V${-long + 6}`, "#ffe2b0", 1.3) +
        group(
          k.form(
            "M0 0Q9 -4 17 0Q25 4 33 0Q31.6 11 33.6 22Q25 26 17 22Q9 18 0 22Z",
            k.linear(
              "flag",
              [0, 0, 34, 0],
              [
                [0, "#ffe98a"],
                [0.28, YELLOW],
                [0.55, "#fff0a0"],
                [0.8, "#f0b321"],
                [1, "#ffdf6a"],
              ],
            ),
            "",
          ) + `<g transform="translate(16 11) scale(${way} 1)">${snail}</g>`,
          `translate(0 ${top}) scale(${way} 1)`,
        ) +
        // Its little lamp, for the evening laps.
        softGlow(k, "lamp", "#ffb0d4", [0, -long, 13], 1) +
        dot(0, -long, 4.8, 4.8, INK) +
        dot(0, -long, 3.2, 3.2, "#ff9cc6") +
        dot(-0.6, -long - 0.6, 1.5, 1.5, "#fff0f7")
      );
    },
    {
      ...ASIDE,
      down: { ...ASIDE.down, top: [30, 72] },
      // Held out ahead and low, so that the muzzle is clear.
      left: {
        foot: [71.3, 155.9],
        top: [8.3, 108.9],
        at: [61.3, 148.4],
        wrist: [70, 138],
      },
      up: { ...ASIDE.up, top: [170, 72] },
    },
  );
const FLAGS = { left: flag(-1), right: flag(1) };
const waved = (view: TailorView) =>
  (view.armsDir === "up" ? FLAGS.right : FLAGS.left)(view);

const daisy =
  Array.from({ length: 6 }, (_, i) =>
    group(
      dot(0, -4, 2.9, 3.5, INK) + dot(0, -4, 2, 2.7, "#ffffff"),
      `rotate(${60 * i})`,
    ),
  ).join("") +
  dot(0, 0, 3, 3, INK) +
  dot(0, 0, 2.2, 2.2, YELLOW);
/** A bucket hat for a long day beside the track: soft crown, brim turned down. */
const HAT = {
  head: "mossloth",
  cloth: MINT,
  brow: 62,
  nape: 66,
  top: 38,
  past: 1,
} as const;
const bucketHat = (k: Kit, dir: RedesignView) => {
  const places = capPlaces(dir, HAT),
    { edge, middle, half } = places,
    { top } = HAT;
  const [ax, ay] = edge[0],
    [bx, by] = edge[edge.length - 1];
  const foot = smooth([...edge].reverse(), false).replace("M", "L");
  /** A line round the brim, a part of the way out to its edge. */
  const round = (part: number) =>
    edge.map(([x, y]): Pt => {
      const u = (x - middle) / half;
      return [x + u * 11 * part, y + (7 + 4 * (1 - u * u)) * part];
    });
  const brim = `${smooth(edge, false)}${smooth(round(1).reverse(), false).replace("M", "L")}Z`;
  const crown = `M${ax} ${ay}L${middle - half * 0.76} ${top + 5}Q${middle - half * 0.7} ${top} ${middle - half * 0.5} ${top - 1}Q${middle} ${top - 3.6} ${middle + half * 0.5} ${top - 1}Q${middle + half * 0.7} ${top} ${middle + half * 0.76} ${top + 5}L${bx} ${by}${foot}Z`;
  const rim = `M${middle - half * 0.76} ${top + 5}Q${middle} ${top + 9} ${middle + half * 0.76} ${top + 5}`;
  return `<g data-hat="worn">${
    k.form(
      brim,
      clothFill(k, "brim", MINT, [ax, 60, bx, 78]),
      [0.32, 0.56, 0.8]
        .map((part) => stitches(smooth(round(part), false), MINT.light, 1.1))
        .join("") + line(smooth(round(1), false), PINK.base, 4.4),
    ) +
    k.form(
      crown,
      clothFill(k, "crown", MINT, [ax, top, bx, 66]),
      line(rim, MINT.deep, 1.4) +
        stitches(rim, MINT.light, 1) +
        line(smooth(edge, false), INK, 15.6) +
        line(smooth(edge, false), PINK.base, 13),
    ) +
    (dir === "up"
      ? ""
      : // A daisy out of its own moss, stuck in the band.
        group(
          daisy,
          dir === "left"
            ? `translate(${middle + 12} 61) scale(.94)`
            : `translate(${middle + 22} 59)`,
        ))
  }</g>`;
};

/**
 * Mossloth "Slow Lane": the calmest marshal of the track; when its flag is out,
 * everyone takes their time.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, MINT),
      ...holding(sleeves(view), waved(view)),
      body: { over: (k) => coverall(k, dir) },
      flame: { keep: "", over: (k) => bucketHat(k, dir) },
    };
  },
};
