/**
 * What a finished Reel is made of again (README.md here, "Filming a take
 * again"): the fights it shows and the one on its cover, and what cast.ts
 * keeps of each.
 */
import { COVERS } from "./covers";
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
