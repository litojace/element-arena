import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { lacedPlates } from "../laced-plates";
import { GILT, GOLD, INK, PLATES } from "./cloth";

/**
 * His helmet: a bowl of riveted plates, a laced neck guard (shikoro) whose
 * front ends turn back beside the face (fukigaeshi), and a gold crescent on the
 * brow. A real kabuto has an opening at the very top; his sprout grows out of it.
 */
interface Bowl {
  dome: string;
  /** The foot of its ribs, which all run up to the opening. */
  ribs: readonly Pt[];
  top: Pt;
  /** The rim along its foot. */
  rim: readonly Pt[];
}
const BOWL: Record<RedesignView, Bowl> = {
  down: {
    dome: "M54 83Q50 47 100 45Q150 47 146 83Q124 72.4 100 72.4Q76 72.4 54 83Z",
    ribs: [
      [62, 80],
      [76, 75],
      [91, 72.6],
      [109, 72.6],
      [124, 75],
      [138, 80],
    ],
    top: [100, 45],
    rim: [
      [54, 83],
      [76, 74.8],
      [100, 72.4],
      [124, 74.8],
      [146, 83],
    ],
  },
  left: {
    dome: "M58.6 78Q57 48 99 45Q146 46 147.6 88Q130 77 104 74.4Q80 72 58.6 78Z",
    ribs: [
      [68, 76],
      [82, 74],
      [97, 74],
      [112, 75.4],
      [126, 78.6],
      [139, 84],
    ],
    top: [98, 45],
    rim: [
      [58.6, 78],
      [80, 73.6],
      [104, 74.6],
      [128, 79],
      [147.6, 88],
    ],
  },
  up: {
    dome: "M54 82Q50 47 100 45Q150 47 146 82Q124 90 100 90Q76 90 54 82Z",
    ribs: [
      [61, 84],
      [75, 88],
      [91, 90],
      [109, 90],
      [125, 88],
      [139, 84],
    ],
    top: [100, 45],
    rim: [
      [54, 82],
      [76, 87.8],
      [100, 89.6],
      [124, 87.8],
      [146, 82],
    ],
  },
};
const bowl = (k: Kit, dir: RedesignView) => {
  const { dome, ribs, top, rim } = BOWL[dir];
  const [tx, ty] = top;
  // Each rib bows outward over the skull.
  const ridges = ribs
    .map(([x, y]) => {
      const bow = tx + (x - tx) * 0.86;
      return `M${x} ${y}Q${bow.toFixed(1)} ${((y + ty) / 2 - 6).toFixed(1)} ${(tx + (x - tx) * 0.2).toFixed(1)} ${ty + 3}`;
    })
    .join("");
  const edge = smooth(rim, false),
    { lacquer } = PLATES;
  return (
    k.form(
      dome,
      k.radial(
        "bowl",
        [84, 56, 66],
        [
          [0, lacquer.light],
          [0.34, lacquer.base],
          [1, lacquer.deep],
        ],
      ),
      line(ridges, INK, 2, 0.75) + line(ridges, GILT, 0.8, 0.8),
    ) +
    line(edge, INK, 6.4) +
    line(edge, GILT, 3.6) +
    line(edge, GOLD.light, 1, 0.8) +
    // The opening's gilt ring.
    path(
      `M${tx - 9} ${ty + 1}A9 3.6 0 1 0 ${tx + 9} ${ty + 1}A9 3.6 0 1 0 ${tx - 9} ${ty + 1}Z`,
      GILT,
      ' stroke-width="1.8"',
    )
  );
};

/** Three rows that flare out round the neck. */
const neckGuard = (k: Kit, dir: RedesignView) =>
  lacedPlates(
    k,
    "neck",
    PLATES,
    {
      down: {
        on: drape([
          [80, 51, 149, 8],
          [108, 38, 162, 12],
        ]),
        from: 80,
        to: 108,
        rows: 3,
        laces: [-0.78, -0.62, 0.62, 0.78],
      },
      left: {
        on: drape([
          [80, 108, 150, 4],
          [109, 110, 163, 5],
        ]),
        from: 80,
        to: 109,
        rows: 3,
        laces: [-0.6, -0.1, 0.4, 0.78],
      },
      up: {
        on: drape([
          [81, 52, 148, 7],
          [107, 39, 161, 11],
        ]),
        from: 81,
        to: 107,
        rows: 3,
        laces: [-0.8, -0.58, -0.35, -0.12, 0.12, 0.35, 0.58, 0.8],
      },
    }[dir],
  );

/** Where the guard's front end turns back: gilt round a red face. */
const TURNED = "M0 -10Q-9 -13 -14 -8Q-16.4 2 -11 11Q-5 12 0 8Z";
const turnedBack = (x: number, y: number, way: 1 | -1, wide = 1) =>
  `<g transform="translate(${x} ${y}) scale(${way * wide} 1)">${path(TURNED, PLATES.lace.base, ` stroke="${INK}" stroke-width="2.1"`)}${line("M-2 -7.6Q-8.6 -10 -11.8 -6.2Q-13.6 1.4 -9.6 8.4Q-5 9 -2 6.4", GILT, 1.5)}</g>`;

/**
 * The crescent on his brow, its horns either side of the sprout. `wide` is how
 * much of its width is seen; the points move, so its outline stays whole.
 */
const crescent = (
  k: Kit,
  {
    x,
    y,
    wide = 1,
    turn = 0,
  }: Record<"x" | "y", number> & {
    wide?: number;
    turn?: number;
  },
) => {
  const at = (u: number) => +(u * wide).toFixed(1),
    [tip, belly, side, inner, notch] = [37, 14, 36, 11, 26].map(at);
  return `<g transform="translate(${x} ${y}) rotate(${turn})">${k.form(
    `M${-tip} -31Q${-side} -4 ${-belly} 6.4Q0 11 ${belly} 6.4Q${side} -4 ${tip} -31Q${notch} -9 ${inner} -4.4Q0 -1.6 ${-inner} -4.4Q${-notch} -9 ${-tip} -31Z`,
    k.linear(
      "crescent",
      [at(-30), -24, at(30), 8],
      [
        [0, GOLD.light],
        [0.45, GOLD.base],
        [1, GOLD.deep],
      ],
    ),
    line(
      `M${at(-34)} -23Q${at(-29)} -5 ${at(-12)} 2Q0 5.4 ${at(12)} 2Q${at(29)} -5 ${at(34)} -23`,
      "#fff8d4",
      1.6,
      0.8,
    ),
  )}${flat("M-4 1Q0 -2 4 1Q3 6 0 7.4Q-3 6 -4 1Z", PLATES.lace.base)}</g>`;
};

export const kabuto = ({ dir }: TailorView): TailoredLayers => {
  if (dir === "down")
    return {
      // Behind the face, which looks out of it.
      head: { under: (k) => neckGuard(k, dir) },
      hat: {
        over: (k) =>
          bowl(k, dir) +
          turnedBack(57, 90, 1) +
          turnedBack(143, 90, -1) +
          crescent(k, { x: 100, y: 66 }),
      },
    };
  if (dir === "left")
    return {
      hat: {
        over: (k) =>
          neckGuard(k, dir) +
          bowl(k, dir) +
          turnedBack(108, 91, -1, 0.9) +
          crescent(k, { x: 72, y: 65, wide: 0.58, turn: -9 }),
      },
    };
  return {
    hat: {
      over: (k) =>
        crescent(k, { x: 100, y: 66 }) + neckGuard(k, dir) + bowl(k, dir),
    },
  };
};
