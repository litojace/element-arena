/** Who plays whom: each champion's acting in a scene, by its id, with the
 *  face the scene's table gives it and the mouth its lines do: whoever has a
 *  line says it, whatever its actor does with its mouth (check-mouths.mts). */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";
import { isStoryMood } from "../../../apps/client/src/art/story-faces";
import { speaking, type Speaks } from "./acting";
import { DRAWN_SHUT, faceAt, type FilmFace } from "./faces";
import type { FigurePose } from "./figures";
import { atLeastShut, withoutLids } from "./held-lids";
import { inMood } from "./mood-mouths";
import type { SceneScript } from "./scene";

/** What an actor decides itself: everything but its face. */
export type Acting = Omit<FigurePose, "mood" | "gaze" | "plain">;
export type Actor = (t: number, speaks: Speaks) => Acting;

/** Mouths that only rest: a story face brings its own in their place. */
const RESTING: readonly FigurePose["mouth"][] = ["shut", "eek", "own"];

/** The stage of somebody with that face. The blink a face changes in never
 *  opens the eyes of one asleep (check-blinks.mts). */
function blinksIn(s: MoveStage, { mood }: FilmFace, shut: number): MoveStage {
  if (DRAWN_SHUT.has(mood)) return withoutLids(s);
  if (shut <= 0) return s;
  s.shut(shut);
  return atLeastShut(s, shut).stage;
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
      act: (s) => acting.act(blinksIn(s, face, shut)),
    };
  };
}
