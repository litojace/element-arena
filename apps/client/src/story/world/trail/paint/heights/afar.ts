/**
 * More of the town farther off, between the stops: a small stone each, too
 * far to be on the way, paled by the evening.
 */
import { blob, type Ctx } from "../../../../comic/scenery/paint/brush";
import { DUSK } from "../../../../comic/scenery/paint/heights-light";
import { cotton } from "../../../../comic/scenery/paint/heights-sky";
import {
  floatingStone,
  type Stone,
} from "../../../../comic/scenery/paint/heights-stones";
import { house, puffTree } from "../../../../comic/scenery/paint/heights-town";
import { toUnits, type TrailFrame } from "../trail-frame";

/** From one stop to the next, in painting units (trail-layout.ts). */
const STEP = 504;

const AFAR: readonly {
  /** Past this stop, in the frame's order, by so much along the way. */
  after: number;
  by?: number;
  up: number;
  rx: number;
  homes: readonly [
    dx: number,
    s: number,
    roof: "sky" | "rose" | "butter" | "mint",
  ][];
  trees: readonly [dx: number, h: number][];
}[] = [
  {
    after: 0,
    up: 254,
    rx: 92,
    homes: [
      [-37, 38, "sky"],
      [17, 43, "butter"],
    ],
    trees: [
      [59, 46],
      [-72, 35],
    ],
  },
  { after: 3, up: 272, rx: 72, homes: [[-16, 37, "rose"]], trees: [[33, 46]] },
  {
    after: 5,
    up: 284,
    rx: 66,
    homes: [],
    trees: [
      [-23, 37],
      [9, 50],
      [37, 34],
    ],
  },
  { after: 6, up: 264, rx: 69, homes: [[14, 38, "mint"]], trees: [[-33, 43]] },
  {
    after: 8,
    by: 800,
    up: 248,
    rx: 81,
    homes: [[-20, 40, "sky"]],
    trees: [
      [28, 51],
      [51, 37],
    ],
  },
];

/** The far stones, and all that stands on them. */
export function townAfar(c: Ctx, frame: TrailFrame) {
  AFAR.forEach(({ after, by = STEP / 2, up, rx, homes, trees }, i) => {
    const [ax, ay] = toUnits(frame.layout.spots[after]);
    const at: Stone = {
      x: ax + by,
      y: ay - up,
      rx,
      ry: rx * 0.17,
      depth: rx * 0.62,
      seed: 331 + i * 13,
    };
    floatingStone(c, at, DUSK);
    trees.forEach(([dx, h], k) =>
      puffTree(c, at.x + dx, at.y - 2, h, i * 3 + k, DUSK, 0.18),
    );
    homes.forEach(([dx, s, roof], k) =>
      house(
        c,
        {
          x: at.x + dx,
          y: at.y + 4,
          s,
          roof,
          pattern: k % 2 ? "dots" : "stripes",
          seed: 40 + i + k,
          far: 0.18,
        },
        DUSK,
      ),
    );
    // Evening air over it, and cloud round its foot.
    blob(c, at.x, at.y + 6, rx * 1.3, rx * 0.8, DUSK.haze, 0.26);
    for (const k of [-0.5, 0.05, 0.55])
      cotton(
        c,
        at.x + k * rx,
        at.y + at.depth + 12,
        rx * 0.26,
        700 + i * 9 + Math.round(k * 10),
        DUSK,
        0.35,
      );
  });
}
