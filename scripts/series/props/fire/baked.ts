/** What the film has of the game's fire, by how it burns (bake.mts). */
const CLUMPS = ["clump-a", "clump-b", "clump-a-ink", "clump-b-ink"] as const;
export const BAKED = {
  molten: ["run", ...CLUMPS, "lick", "tail", "breath"],
  coals: ["run", ...CLUMPS, "lick", "tail"],
} as const;
export type FilmBurns = keyof typeof BAKED;
/** Pictures in one loop: about one for each of the film's. */
export const PICTURES = 20;
