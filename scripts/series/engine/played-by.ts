/** Who plays whom: each champion's acting in a scene, by its id, with the
 *  face the scene's table gives it and the mouth its lines do. */
import type { CharacterId } from "@arena/shared";
import { isStoryMood } from "../../../apps/client/src/art/story-faces";
import { speaking, type Speaks } from "./acting";
import { faceAt } from "./faces";
import type { FigurePose } from "./figures";
import type { SceneScript } from "./scene";

/** What an actor decides itself: everything but its face. */
export type Acting = Omit<FigurePose, "mood" | "gaze">;
export type Actor = (t: number, speaks: Speaks) => Acting;

/** Mouths that only rest: a story face brings its own in their place. */
const RESTING: readonly FigurePose["mouth"][] = ["shut", "eek", "own"];

export function playedBy(
  script: SceneScript,
  actors: Partial<Record<CharacterId, Actor>>,
) {
  const speaks = speaking(script);
  return (t: number, id: CharacterId): FigurePose => {
    const actor = actors[id];
    if (!actor) throw new Error(`${script.name}: nobody plays ${id}`);
    const acting = actor(t, speaks);
    const { face, shut } = faceAt(t, script.faces?.[id], script.cuts);
    const faceOwn = isStoryMood(face.mood) && !speaks(t, id);
    return {
      ...acting,
      ...face,
      mouth: faceOwn && RESTING.includes(acting.mouth) ? "own" : acting.mouth,
      act(s) {
        acting.act(s);
        if (shut > 0) s.shut(shut);
      },
    };
  };
}
