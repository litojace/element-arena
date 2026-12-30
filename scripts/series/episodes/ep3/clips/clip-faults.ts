/** What a moving shot needs of its cast's faces, and what is wrong with their
 *  ears. */
import type { CharacterId } from "@arena/shared";
import type { FaceTable } from "../../../engine/faces";
import type { Actor } from "../cast/roof-actors";

/** What its still needs and what the clip adds. */
export const everyFace = (still: FaceTable, more: FaceTable): FaceTable =>
  Object.fromEntries(
    (Object.keys({ ...still, ...more }) as CharacterId[]).map((id) => [
      id,
      [...(still[id] ?? []), ...(more[id] ?? [])],
    ]),
  );

/** An ear may be turned outward only from the front or behind, where each half
 *  of the drawing has one: from the side that makes three of two. */
export const threeEars = (who: readonly Actor[]) =>
  who
    .filter(
      ({ facing, turned }) =>
        turned?.ears && (facing === "left" || facing === "right"),
    )
    .map(({ id }) => `${id} has three ears: \`turned.ears\` from the side`);
