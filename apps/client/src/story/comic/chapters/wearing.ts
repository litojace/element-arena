/** The same figures, on another page, with other faces. */
import type { ComicActor, ComicCast } from "../comic-types";

/** What a face is, and where it looks, through a panel. */
export type Face = Pick<ComicActor, "mood" | "moods" | "gaze" | "gazes">;

/**
 * `actors` with the faces they wear on this page, by who they are: a group
 * that stands the same way on several pages hears something else on each.
 */
export const wearing = (
  actors: readonly ComicActor[],
  faces: Partial<Record<ComicCast, Face>>,
): ComicActor[] => actors.map((actor) => ({ ...actor, ...faces[actor.who] }));
