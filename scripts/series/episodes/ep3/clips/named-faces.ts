/** A figure has only the faces its shot's table names. Asked for another, the
 *  film stops at that frame; without its plain eyes it has a black square. */
import { facesOf, plainFacesOf, type FaceTable } from "../../../engine/faces";
import { isEverydayFace } from "../../../../../apps/client/src/art/story-faces";
import type { Actor } from "../cast/roof-actors";

/** What `who` ask for that `table` doesn't name. */
export const unnamedFaces = (
  who: readonly Pick<Actor, "id" | "mood" | "gaze" | "plain">[],
  table: FaceTable,
) =>
  who.flatMap(({ id, mood = "normal", gaze, plain }) => {
    const named = (plain ? plainFacesOf : facesOf)(table, id);
    return isEverydayFace({ mood, gaze }) ||
      named.some((it) => it.mood === mood && it.gaze === gaze)
      ? []
      : [
          `${id} has no ${plain ? "plain " : ""}face "${mood}${gaze ? ` ${gaze}` : ""}": the clip's faces must name it${plain ? " with plain: true" : ""}`,
        ];
  });

const FPS = 30;
/** The same of a whole clip, frame by frame, before any is drawn: a face that
 *  is missing for three frames slips past a quick take. */
export const unnamedInClip = (
  seconds: number,
  whoAt: (t: number) => Parameters<typeof unnamedFaces>[0],
  table: FaceTable,
) => {
  const first = new Map<string, number>();
  for (let frame = 0; frame < Math.round(seconds * FPS); frame++)
    for (const fault of unnamedFaces(whoAt(frame / FPS), table))
      if (!first.has(fault)) first.set(fault, frame / FPS);
  return [...first].map(([fault, at]) => `${fault} (from ${at.toFixed(2)} s)`);
};
