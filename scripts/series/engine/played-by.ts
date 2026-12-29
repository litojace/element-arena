/** Who plays whom: each champion's acting in a scene, by its id, with the
 *  face the scene's table gives it and the mouth its lines do: whoever has a
 *  line says it, whatever its actor does with its mouth (check-mouths.mts). */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";
import { isStoryMood } from "../../../apps/client/src/art/story-faces";
import { speaking, type Speaks } from "./acting";
import { faceAt } from "./faces";
import type { FigurePose } from "./figures";
import { inMood } from "./mood-mouths";
import type { SceneScript } from "./scene";

/** What an actor decides itself: everything but its face. */
export type Acting = Omit<FigurePose, "mood" | "gaze" | "plain">;
export type Actor = (t: number, speaks: Speaks) => Acting;

/** Mouths that only rest: a story face brings its own in their place. */
const RESTING: readonly FigurePose["mouth"][] = ["shut", "eek", "own"];

/** The same stage, on which eyes are at least so `shut`: the blink a face
 *  changes in never opens those of one asleep (check-blinks.mts). */
function alsoShut(s: MoveStage, shut: number): MoveStage {
  s.shut(shut);
  return Object.assign(Object.create(s) as MoveStage, {
    shut: (amount: number) => s.shut(Math.max(amount, shut)),
  });
}

export function playedBy(
  script: Pick<SceneScript, "name" | "faces" | "cuts" | "lines" | "screams">,
  actors: Partial<Record<CharacterId, Actor>>,
) {
  const speaks = speaking(script);
  return (t: number, id: CharacterId): FigurePose => {
    const actor = actors[id];
    if (!actor) throw new Error(`${script.name}: nobody plays ${id}`);
    const acting = actor(t, speaks);
    const { face, shut } = faceAt(t, script.faces?.[id], script.cuts);
    const said = speaks(t, id);
    const faceOwn = isStoryMood(face.mood) && RESTING.includes(acting.mouth);
    return {
      ...acting,
      ...face,
      mouth: said ? inMood(said, face.mood) : faceOwn ? "own" : acting.mouth,
      act: (s) => acting.act(shut > 0 ? alsoShut(s, shut) : s),
    };
  };
}
