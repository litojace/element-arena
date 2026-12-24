/**
 * A panel's cast once it has all happened: walked in, turned, their last
 * face on. For the page after it in the same place, where they only stand.
 */
import type { ComicActor } from "../comic-types";

export const arrived = (actors: readonly ComicActor[]): ComicActor[] =>
  actors.map(({ begins, legs, beats, moods, turns, ...actor }) => ({
    ...actor,
    mood: moods?.at(-1)?.mood ?? actor.mood,
    facing: turns?.at(-1)?.facing ?? actor.facing,
  }));
