/** The lake on the story council's map: it is the film's own (lake/map.ts;
 *  docs/series/story-room/episode-4-picture-by-picture.md). */
import type { CouncilMap } from "../../continuity/against-table";

/** Nobody is quite on the ice at every frame of a step, in units. */
const OFF = 0.06;
export const COUNCIL_MAP: CouncilMap = {
  place: (x, y) => ({ x, y }),
  under: ({ up }) => (up <= OFF ? "ice" : "air"),
  leftEnd: "the shore",
  ways: { right: 0, us: 90, left: 180, away: -90 },
};
