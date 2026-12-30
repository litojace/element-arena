/** Episode 3's shots, for whatever opens each of them (continuity/). */
import { oneByOne } from "../../../continuity/asked-shots";
import type { FilmShot } from "../../../continuity/film-shot";
import { CUT_SHOTS, filmedAs } from "../plan/cut";

export const filmShots = (): FilmShot[] =>
  oneByOne(CUT_SHOTS).map(({ name, from, lasts }) => ({
    ...{ name, from, lasts },
    opens: {
      module: "scripts/series/episodes/ep3/clips/clip-page.ts",
      ...{ by: "openMoving", which: filmedAs(name) },
    },
  }));
