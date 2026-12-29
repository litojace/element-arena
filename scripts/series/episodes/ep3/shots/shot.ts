/** One shot of the film as one picture: its number in plan/shots.md, who is in
 *  it and where. What moves in it comes on top. */
import { isStoryMood } from "../../../../../apps/client/src/art/story-faces";
import type { FaceTable } from "../../../engine/faces";
import type { Actor } from "../cast/roof-actors";
import type { RoofThings } from "../props/roof-things";
import { NEON_NIGHT } from "../roof/night";
import type { RoofState } from "../roof/pieces";
import type { Shown } from "../roof-stage";

export interface RoofShot {
  shot: number;
  lens: Shown["lens"];
  /** What differs from a night with all doors shut. */
  state?: Partial<RoofState>;
  /** Who and what is in it, once all props are painted. */
  staged(ready: RoofThings): {
    who: readonly Actor[];
    things?: Shown["things"];
    lights?: Shown["lights"];
    box?: Shown["box"];
    before?: Shown["before"];
  };
}
export const ALL_SHUT: RoofState = {
  night: NEON_NIGHT,
  ...{ stairsDoor: 0, houseDoor: 0, cabDoors: 0, sunk: 0 },
};
/** The box's number: it has gone down by one when the sun comes up. */
export const numberIn = ({ shot }: RoofShot) => (shot < 48 ? 8 : 7);
/** Every face they have in it: what their rigs must load. */
export const facesOf = (who: readonly Actor[]): FaceTable =>
  Object.fromEntries(
    who.map(({ id, mood = "normal", gaze, plain }) => {
      if (gaze && mood !== "normal" && !isStoryMood(mood))
        throw new Error(`${id}: a ${mood} face has no look to the ${gaze}`);
      return [
        id,
        [{ from: 0, gaze, plain, mood: isStoryMood(mood) ? mood : "normal" }],
      ];
    }),
  );
