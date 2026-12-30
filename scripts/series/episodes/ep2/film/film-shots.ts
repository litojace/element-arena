/** Episode 2's shots, for whatever opens each of them (continuity/). */
import type { FilmShot } from "../../../continuity/film-shot";
import { labelOf, numberFrom } from "../plan/shots";
import { theShot, timedShots } from "../plan/timed";

/** Those asked for by their labels, or all. */
export function filmShots(asked: readonly string[]): FilmShot[] {
  const all = timedShots();
  return (
    asked.length ? asked.map((it) => theShot(numberFrom(it), all)) : all
  ).map(({ number, lasts }) => ({
    ...{ name: labelOf(number), lasts },
    opens: {
      module: "scripts/series/episodes/ep2/film/film-page.ts",
      ...{ by: "openShot", which: number },
    },
  }));
}
