/** The roof on the story council's map: it is the film's own (roof-map.ts;
 *  docs/series/story-room/episode-3-picture-by-picture.md). */
import type { CouncilMap } from "../../continuity/against-table";

/** Nobody is quite on the ground at every frame of a step, in units. */
const OFF = 0.06;
export const COUNCIL_MAP: CouncilMap = {
  place: (x, y) => ({ x, y }),
  under: ({ up }) => (up <= OFF ? "floor" : "air"),
  leftEnd: "the elevator",
  ways: { right: 0, us: 90, "to us": 90, left: 180, away: -90 },
};
