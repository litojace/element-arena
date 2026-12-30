/** Episode 1's shots, for whatever opens each of them (continuity/): from one
 *  cut to the next, by the film's second they start at. */
import type { FilmShot } from "../../../continuity/film-shot";
import { EPISODE_1 } from "../episode";

export function filmShots(): FilmShot[] {
  const { cuts = [], seconds } = EPISODE_1.script,
    froms = [
      ...new Set([0, ...cuts, ...EPISODE_1.parts.map((it) => it.start)]),
    ].sort((a, b) => a - b);
  return froms
    .map((from, i) => ({ from, lasts: (froms[i + 1] ?? seconds) - from }))
    .map(({ from, lasts }) => ({
      ...{ name: from.toFixed(1).padStart(5, "0"), from, lasts },
      opens: {
        module: "scripts/series/episodes/ep1/cuts/shot-page.ts",
        ...{ by: "openShot", which: from },
      },
    }));
}
