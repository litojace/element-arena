/** Episode 3's shots, for whatever opens each of them (continuity/). */
import type { FilmShot } from "../../../continuity/film-shot";
import { CUT_SHOTS, cutShot, filmedAs } from "../plan/cut";

/** Those asked for by their names, or all. */
export const filmShots = (asked: readonly string[]): FilmShot[] =>
  (asked.length ? asked.map(cutShot) : CUT_SHOTS).map(({ name, lasts }) => ({
    ...{ name, lasts },
    opens: {
      module: "scripts/series/episodes/ep3/clips/clip-page.ts",
      ...{ by: "openMoving", which: filmedAs(name) },
    },
  }));
