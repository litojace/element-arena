/** Sweet Kitchen on the story council's map
 *  (docs/series/story-room/episode-2-picture-by-picture.md): x counts ten steps
 *  along the bench from the oven's mouth, y one from the bench's middle to its
 *  edge at the cupboards. */
import type { CouncilMap } from "../../continuity/against-table";
import { BENCH } from "./kitchen-map";

const ALONG = (BENCH.right - BENCH.left) / 10,
  HALF = (BENCH.front - BENCH.back) / 2;
/** Nobody is quite on the ground at every frame of a step, in units. */
const OFF = 0.06;

export const COUNCIL_MAP: CouncilMap = {
  place: (x, y) => ({
    x: BENCH.left + ALONG * x,
    y: BENCH.back + HALF - HALF * y,
  }),
  under: ({ up }) =>
    up <= OFF ? "floor" : Math.abs(up - BENCH.tall) <= OFF ? "bench" : "air",
  leftEnd: "the oven",
  ways: { door: 0, sacks: 90, oven: 180, cupboards: -90 },
};
