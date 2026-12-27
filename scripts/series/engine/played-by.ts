/** Who plays whom: each champion's acting in a scene, by its id. */
import type { CharacterId } from "@arena/shared";
import type { Speaks } from "./acting";
import type { FigurePose } from "./figures";

export type Actor = (t: number, speaks: Speaks) => FigurePose;

export const playedBy =
  (
    scene: string,
    actors: Partial<Record<CharacterId, Actor>>,
    speaks: Speaks,
  ) =>
  (t: number, id: CharacterId): FigurePose => {
    const actor = actors[id];
    if (!actor) throw new Error(`${scene}: nobody plays ${id}`);
    return actor(t, speaks);
  };
