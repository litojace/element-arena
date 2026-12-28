/**
 * What a finished Reel is made of again (README.md here, "Filming a take
 * again"): the fights it shows and the one on its cover, what cast.ts keeps of
 * each, and what is drawn over them.
 */
import { COVERS } from "./covers";
import { openingFilm } from "./openings";
import { SCENES } from "./scenes";
import { EDITS } from "./trials";

/** The files cast.ts writes for a fight: every tick, who is where, which take
 * it is, and the same as the Reel hears it. */
export const KEPT = ["", "-spots", "-pick", "-quiet"] as const;

/** The fights of a Reel, its cover's last. */
export function fightsOf(name: string): string[] {
  const reel = EDITS[name];
  if (!reel) throw new Error(`no Reel "${name}" in reels.ts`);
  const cover = COVERS[name]?.film;
  const films = [
    ...reel.shots.map(({ film }) => film),
    ...(cover ? [cover] : []),
  ];
  return [...new Set(films)].filter((film) => SCENES[film]);
}

/** The tools that draw over a Reel's fights once they are filmed, in order,
 * each with its arguments. */
export function drawnOver(name: string): string[][] {
  const shows = (film: string) =>
    EDITS[name].shots.some((shot) => shot.film === film);
  return [
    ...(shows("lineup") ? [["lineup.ts"]] : []),
    // Its window shows the first fight: it is as new as that one is.
    ...(shows(openingFilm(name)) ? [["opening.ts", name, "window"]] : []),
    ["draw.ts", name],
  ];
}
