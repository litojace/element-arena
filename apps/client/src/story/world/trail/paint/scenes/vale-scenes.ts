/**
 * The open Vale's scenes on the trail, from the comic's own props
 * (story/comic/scenery/paint/vale-props.ts): the trailhead's signpost
 * under the pines, Terradon asleep as a boulder by the road, Pillarfoot's
 * cottages and well, and plain meadow.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  BOULDER_SIZE,
  boulder as boulderPicture,
} from "../../../../comic/scenery/paint/vale-boulder";
import {
  bush,
  cottage,
  pineShade,
  pineTree,
  rock,
  sheep,
  signpost,
  well,
  windmill,
} from "../../../../comic/scenery/paint/vale-props";
import { STOP_CLEAR, groundShade, type ScenePainter } from "./scene-kit";

/** A stand of pines, tallest in the middle, each with its east shade. */
function pines(
  c: Ctx,
  spots: readonly (readonly [number, number, number])[],
  seed: number,
) {
  for (const [x, y, h] of spots) pineShade(c, x, y, h);
  spots.forEach(([x, y, h], i) => pineTree(c, x, y, h, seed + i));
}

export const trailhead: ScenePainter = {
  back(c, s) {
    // Pines on the high ground west of the stop, the road's beginning.
    const x0 = s.x - STOP_CLEAR - 40;
    pines(
      c,
      [
        [x0 - 250, s.roadY(x0 - 250) - 70, 190],
        [x0 - 160, s.roadY(x0 - 160) - 52, 250],
        [x0 - 70, s.roadY(x0 - 70) - 60, 170],
      ],
      70,
    );
    bush(c, x0 + 10, s.roadY(x0 + 10) - 38, 20, 71);
  },
  front(c, s) {
    // The signpost where the trail begins, on the road's near side.
    const x = s.x - STOP_CLEAR - 30;
    groundShade(c, x, s.roadY(x) + 46, 22);
    signpost(c, x, s.roadY(x) + 46, 130);
    rock(c, x - 60, s.roadY(x - 60) + 58, 18, 72);
  },
};

export const boulder: ScenePainter = {
  back(c, s) {
    // Terradon, asleep: the boulder across the road's far half, east of
    // the stop, as the comic's opening shows it.
    const x = s.x + STOP_CLEAR + 50;
    const foot = s.roadY(x) + 6;
    const k = 0.32;
    c.save();
    c.translate(x - (BOULDER_SIZE.w * k) / 2, foot - BOULDER_SIZE.h * k);
    c.scale(k, k);
    boulderPicture(c);
    c.restore();
    const px = s.x - STOP_CLEAR - 90;
    pines(
      c,
      [
        [px - 50, s.roadY(px - 50) - 64, 170],
        [px + 20, s.roadY(px + 20) - 52, 210],
      ],
      81,
    );
  },
  front(c, s) {
    rock(c, s.x + STOP_CLEAR + 10, s.roadY(s.x + 100) + 56, 14, 82);
    bush(c, s.x - STOP_CLEAR - 40, s.roadY(s.x - 140) + 64, 18, 83);
  },
};

export const village: ScenePainter = {
  back(c, s) {
    // Pillarfoot behind the road: its windmill on the rise, three stone
    // cottages, the dry well beside the road.
    const top = Math.min(s.roadY(s.x - 200), s.roadY(s.x + 200));
    windmill(c, s.x + 40, top - 150, 120, 0.2);
    for (const [dx, size, seed] of [
      [-200, 70, 1],
      [-120, 58, 2],
      [160, 74, 3],
    ] as const)
      cottage(c, s.x + dx, s.roadY(s.x + dx) - 44, size, seed, 0.06);
  },
  front(c, s) {
    const x = s.x + STOP_CLEAR + 50;
    well(c, x, s.roadY(x) + 70, 90);
    sheep(c, s.x - STOP_CLEAR - 60, s.roadY(s.x - 160) + 64, 30, 4, 1, true);
  },
};

export const meadow: ScenePainter = {
  back(c, s) {
    bush(c, s.x - STOP_CLEAR - 60, s.roadY(s.x - 150) - 40, 22, s.seed);
    pines(c, [[s.x + STOP_CLEAR + 80, s.roadY(s.x + 170) - 56, 180]], s.seed);
  },
  front(c, s) {
    rock(c, s.x + STOP_CLEAR + 30, s.roadY(s.x + 120) + 58, 16, s.seed + 1);
  },
};
