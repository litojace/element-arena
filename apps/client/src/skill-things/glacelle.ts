/** Glacelle's skills, each the ice or snow her fight draws
 * (skill-fx/glacelle, ultimate-fx/whiteout). */
import { CHARACTERS } from "@arena/shared";
import { iceTones, shard, spike } from "../fx-bits/crystal";
import { TAU, hash } from "../fx-kits";
import * as ice from "../skill-fx/glacelle/black-ice";
import { heart, petal } from "../skill-fx/glacelle/frost-bloom";
import { drift, iceFlower } from "../ultimate-fx/storm-shapes";
import { egg, sign } from "./emblems";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  band,
  far,
  lin,
  path,
  sky,
  solid,
  stroke,
  type Point,
} from "./paint";

/** Her polar night: a clear cold blue, pale where the snow lights it. */
const polar = (x = 14, y = 4, strength = 0.55) =>
  sky(["#3f6fbd", "#26488f", "#101f4d"], "#b8e6ff", x, y, strength);
const snowfield = (y: number, top: string, foot: string) =>
  far(`M-2 ${y + 3}Q16 ${y - 4} 34 ${y}T66 ${y - 1}V66H-2Z`, top, foot);

const COLOR = CHARACTERS.glacelle.color;
const HERE = { x: 0, y: 0 };
const ICE = iceTones(COLOR);
const ICE_EDGE = "#1c4a86";

/** The edge of the frozen sheet, `r` out, chipped all round. */
const sheetEdge = (r: number, lower = 0) =>
  Array.from({ length: 17 }, (_, i) => {
    const a = (i / 17) * TAU,
      out = r * (1 - 0.09 * hash(i * 1.7 + 4));
    return { x: Math.cos(a) * out, y: Math.sin(a) * out + lower };
  });

/** Flakes in the air: where, and how big. */
const flakes = (points: [number, number, number][]) =>
  points
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eaf7ff"/>`)
    .join("");

/** Her breath: thin at her mouth on the left, wider as it rolls out, its front
 * in round heads. */
const BREATH =
  "M3 38C12 36 22 31 30 21L38 50C26 46 14 42 3 38Z" +
  egg(33, 23, 8, 7) +
  egg(43, 17.5, 8.4, 7.6) +
  egg(51.5, 25, 8, 7.8) +
  egg(54, 36, 7.4, 7.6) +
  egg(48.5, 46, 8.4, 7.8) +
  egg(37, 48, 8, 6.6) +
  egg(40, 34, 13, 14);
const BREATH_LIT =
  "M9 37.500C17 35 25 30 31 22L36 41C26 42 16 40 9 37.500Z" +
  egg(32.5, 22, 6, 4.8) +
  egg(42.5, 16, 6.4, 5.4) +
  egg(50.5, 23.5, 6, 5.6) +
  egg(53, 34, 5.2, 5.4) +
  egg(47, 43.5, 6, 5.4) +
  egg(36.5, 44, 5, 4.6) +
  egg(40, 31, 12, 12.6);
/** The fronts behind the first, each a bank of its own. */
const FRONTS =
  "M37 17.500C42 18 43.500 22 42.500 24.500C47 26 48 30.500 46 33.500C49 36.500 48 41 44.500 42.500C44.500 46 41.500 48 38.500 48" +
  "M24 27.500C27.500 27.500 29.500 30 29 32.500C32 34 32 38 29.500 39.500C29 42 27 43 25 43";

/** A gust of snow from (x, y), its front end curling over. */
function gust(x: number, y: number, long: number, thick: number) {
  const n = 26,
    points: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      over = Math.max(0, (u - 0.5) / 0.5),
      heading = -0.1 - 6 * over ** 1.5 + 0.22 * Math.sin(u * 7);
    points.push([x, y, thick * Math.sin(Math.PI * (0.005 + 0.93 * u)) ** 0.6]);
    const step = (long / n) * (1 - 0.45 * over);
    x += Math.cos(heading) * step;
    y += Math.sin(heading) * step;
  }
  return solid(band(points), lin(["#ffffff", "#e6f5ff", "#a9cfee"]), {
    edge: ICE_EDGE,
  });
}

export const GLACELLE: Record<string, Thing> = {
  // A chipped arrowhead of ice, two crumbs dropping off behind it.
  "Rime Shard": {
    el: "water",
    size: 0.9,
    scene: () =>
      polar(50, 6, 0.6) +
      far(
        "M-2 50L10 36L20 46L34 32L48 47L56 40L66 50V66H-2Z",
        "#4a78bf",
        "#1b3673",
      ),
    draw: () =>
      fought(ICE_EDGE, (g) => {
        shard(g, { x: 33, y: 31 }, -0.8, 50, 13, 0.35, ICE);
        shard(g, { x: 13, y: 42 }, 0.5, 10, 3.6, 0, ICE);
        shard(g, { x: 24, y: 54 }, -0.2, 8, 3, 0, ICE);
      }),
  },
  // A dark sheet polished flat, a broken lip of rime round it, cracks in it.
  "Black Ice": {
    el: "water",
    scene: () => polar(14, 4, 0.7) + snowfield(18, "#a9cdf0", "#4a74b4"),
    draw: () =>
      at(
        32,
        36,
        0,
        "1 0.7",
        fought(ICE_EDGE, (g) => {
          const tones = ice.tonesOf(COLOR);
          g.fillStyle(0x3f6aa8).fillPoints(sheetEdge(28.6, 4), true);
          g.fillStyle(0xf4fbff).fillPoints(sheetEdge(27.6), true);
          g.fillStyle(0xa9cdf0).fillPoints(sheetEdge(24.4), true);
          g.fillStyle(tones.ink).fillPoints(sheetEdge(23.4), true);
          g.fillStyle(tones.deep).fillPoints(sheetEdge(21.5, 1.4), true);
          ice.sky(g, { x: -2, y: -1 }, 23.5, tones, 1.8, 0);
        }),
      ) +
      // Hairlines where it will split.
      stroke(
        "M52 28L43 32L37 30M43 32L40 38L44 43M40 38L31 40L27 47",
        "#eaf7ff",
        0.9,
      ) +
      // Rime standing on its far lip.
      fought(ICE_EDGE, (g) => {
        for (const [x, y, high, lean] of [
          [13, 25, 9, -0.35],
          [23, 20, 11, 0.3],
          [18, 22, 15, -0.08],
        ] as const)
          spike(g, { x, y }, high, 3.4, lean, ICE);
      }),
  },
  // One great flower of ice, open flat.
  "Frost Bloom": {
    el: "water",
    scene: () => polar(32, 28, 0.55) + snowfield(48, "#3f68ad", "#152a61"),
    draw: () =>
      at(
        32,
        32,
        0,
        0.29,
        fought(ICE_EDGE, (g) => {
          for (const [shift, reach, wide] of [
            [0, 98, 30],
            [0.5, 62, 20],
          ])
            for (let i = 0; i < 8; i++)
              petal(
                g,
                HERE,
                ((i + shift) / 8) * TAU - TAU / 4,
                6,
                reach,
                wide,
                0.2,
                ICE,
                1.17,
              );
          heart(g, HERE, 11, ICE, 1);
        }),
      ),
  },
  // Her breath rolling out: thick fog, front behind front, wider as it goes.
  "Frost Breath": {
    el: "water",
    scene: () =>
      polar(12, 8, 0.5) +
      far("M-2 44Q18 36 36 43T66 40V66H-2Z", "#4270b8", "#16306b"),
    draw: () =>
      at(
        31,
        33,
        -24,
        0.98,
        at(
          -32,
          -34,
          0,
          1,
          sign(
            BREATH,
            lin(["#cfe8fb", "#a5cdf0", "#7fb0e2"], [0.2, 0, 0.6, 1]),
            ICE_EDGE,
            path(BREATH_LIT, "#f8fdff") + stroke(FRONTS, "#8fbbe6", 1.8),
          ),
        ),
      ) +
      // Hoarfrost thrown off along both its sides.
      fought(ICE_EDGE, (g) => {
        shard(g, { x: 14, y: 26 }, -0.95, 10, 3.4, 0.2, ICE);
        shard(g, { x: 34, y: 56 }, 0.1, 10, 3.4, 0.2, ICE);
      }),
  },
  // The blizzard: gusts of driven snow curling over, a drift piled under them.
  Whiteout: {
    el: "water",
    size: 0.96,
    scene: () => polar(50, 6, 0.8) + snowfield(50, "#5f8fd0", "#1c3a7a"),
    draw: () =>
      gust(10, 23, 52, 6) +
      gust(5, 35, 78, 8) +
      fought(ICE_EDGE, (g) => {
        drift(g, { x: 35, y: 54 }, 50, 11, 1, 24);
        iceFlower(g, { x: 23, y: 56 }, 18, 4, COLOR);
      }) +
      // The snow blown up against its foot.
      solid(
        "M11 57.500C14 53 19 51.500 24 52.500C29 53 34 55 36 57.500C31 60 16 60 11 57.500Z",
        lin(["#ffffff", "#e6f5ff", "#a9cfee"]),
        { edge: ICE_EDGE, w: 0.9 },
      ) +
      flakes([
        [14, 14, 1.8],
        [32, 10, 1.4],
        [54, 44, 1.8],
        [10, 44, 1.4],
      ]),
  },
};
