/** Episode 2's shots, for whatever opens each of them (continuity/). */
import type { FilmShot } from "../../../continuity/film-shot";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";

export const filmShots = (): FilmShot[] =>
  timedShots().map(({ number, at, lasts }) => ({
    ...{ name: labelOf(number), from: at, lasts },
    opens: {
      module: "scripts/series/episodes/ep2/film/film-page.ts",
      ...{ by: "openShot", which: number },
    },
  }));
