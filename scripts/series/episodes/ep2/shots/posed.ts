/**
 * A shot told by one picture of it: who stands where, and in which pose. Its
 * still is that picture; what moves in it comes on top.
 */
import { isStoryMood } from "../../../../../apps/client/src/art/story-faces";
import type { FaceTable } from "../../../engine/faces";
import type { Actor } from "../cast/actors";
import type { Ready } from "../clips/clip";
import { ALL_LIT } from "../kitchen/evening";
import type { Shown } from "../kitchen-stage";
import type { KitchenShot } from "./shot";

interface Posed extends Partial<
  Omit<Shown, "lens" | "actors" | "things" | "covers">
> {
  lens: Shown["lens"];
  who: readonly Actor[];
  things?: (ready: Ready) => Shown["things"];
  covers?: (ready: Ready) => Shown["covers"];
  over?: KitchenShot["over"];
  words?: KitchenShot["words"];
  /** When its still is taken: once all its words are there. */
  still?: number;
}
/** Every face they have in it: what their rigs must load. */
export const facesOf = (who: readonly Actor[]): FaceTable =>
  Object.fromEntries(
    who.map(({ id, mood = "normal", gaze, plain, afraid }) => [
      id,
      [
        {
          from: 0,
          gaze,
          plain: !!plain,
          afraid,
          mood: isStoryMood(mood) ? mood : "normal",
        },
      ],
    ]),
  );
export const posed = (
  shot: number,
  { who, things, covers, over, words, still = 0, ...scene }: Posed,
): KitchenShot => ({
  ...{ shot, seconds: 1, still, over, words },
  cast: who.map(({ id }) => id),
  faces: facesOf(who),
  shows: (_, ready) => ({
    ...{ ovenOpen: 1, evening: ALL_LIT },
    ...{
      ...scene,
      actors: who,
      things: things?.(ready),
      covers: covers?.(ready),
    },
  }),
});
