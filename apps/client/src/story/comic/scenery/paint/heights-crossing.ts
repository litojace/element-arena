/**
 * The way on from Pillow Port at dusk (chapter 4, after the first stage):
 * the port's last stone on the left, the Sheep Field's on the right, and
 * between them the town's one rope bridge. Its middle is left clear: that is
 * where Zest's dream comes down (the props heights-dream-in and
 * heights-dream).
 */
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import { cotton } from "./cloud-sea";
import { fence, sheepCloud } from "./heights-field";
import { duskShade, groundShade } from "./heights-form";
import type { HeightsLight } from "./heights-light";
import {
  flagPath,
  floatingStone,
  meadow,
  on,
  onTop,
  ropeBridge,
  type Stone,
} from "./heights-stones";
import {
  house,
  houseShade,
  puffTree,
  streetLamp,
  type House,
} from "./heights-town";

const { w: W } = FRAME;

const PORT_END: Stone = {
  x: 960,
  y: 712,
  rx: 600,
  ry: 80,
  depth: 320,
  seed: 151,
  crystals: [{ at: 0.7, down: 0.26, shards: 4, size: 1.4, lean: 0.3 }],
};
const FIELD_END: Stone = {
  x: 2700,
  y: 690,
  rx: 560,
  ry: 76,
  depth: 300,
  seed: 157,
  crystals: [{ at: 0.3, down: 0.3, shards: 3, size: 1.3, lean: -0.25 }],
};
const LAST_HOUSE: House = {
  x: 690,
  y: 690,
  s: 200,
  roof: "mint",
  pattern: "dots",
  chimney: "bare",
  seed: 47,
};

export function crossing(c: Ctx, light: HeightsLight) {
  for (const s of [PORT_END, FIELD_END]) floatingStone(c, s, light);
  flagPath(
    c,
    [on(PORT_END, -0.5, 0.42), on(PORT_END, 0.2, 0.36), on(PORT_END, 0.92, 0)],
    50,
    light,
    51,
  );
  flagPath(
    c,
    [
      on(FIELD_END, -0.92, 0),
      on(FIELD_END, -0.1, 0.34),
      on(FIELD_END, 0.8, 0.2),
    ],
    46,
    light,
    53,
  );
  const lamp = on(PORT_END, 0.24, -0.4),
    tree = on(FIELD_END, 0.62, -0.42),
    flock = [
      [on(FIELD_END, -0.02, -0.28), 122, 65, -1],
      [on(FIELD_END, 0.36, 0.02), 150, 66, 1],
    ] as const;
  onTop(c, PORT_END, () =>
    duskShade(c, (s) => {
      houseShade(s, LAST_HOUSE, light);
      groundShade(s, ...lamp, 16, 90, light);
    }),
  );
  onTop(c, FIELD_END, () =>
    duskShade(c, (s) => {
      groundShade(s, ...tree, 60, 110, light);
      for (const [[x, y], size] of flock) groundShade(s, x, y, size, 60, light);
    }),
  );
  house(c, LAST_HOUSE, light);
  streetLamp(c, ...lamp, 230, light, 1);
  puffTree(c, ...tree, 250, 13, light);
  fence(
    c,
    FIELD_END,
    [
      [-0.5, -0.78],
      [-0.28, -0.88],
      [-0.06, -0.93],
      [0.16, -0.93],
      [0.38, -0.88],
    ],
    64,
    light,
  );
  for (const [[x, y], size, seed, dir] of flock)
    sheepCloud(c, x, y, size, seed, light, dir);
  ropeBridge(c, on(PORT_END, 0.95, 0), on(FIELD_END, -0.95, 0), 92, light, 1.9);
  for (const s of [PORT_END, FIELD_END])
    meadow(c, s, 280, light, (_x, y) => y > s.y + s.ry * 0.62);
  for (const [x, y, s] of [
    [430, 934, 96],
    [1560, 944, 84],
    [1800, 930, 62],
    [2060, 942, 80],
    [3220, 934, 98],
  ])
    cotton(c, x, y, s, x + W, light, 0.4);
}
