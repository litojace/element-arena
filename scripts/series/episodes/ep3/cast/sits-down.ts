/**
 * Whoever its place says `sits` has its bottom on the floor too: `sits` alone
 * only lays its legs, its arms and its coat down, while the body stays as high
 * as one who stands, so that legs and bottom hung over the floor and the tail
 * alone lay on it (the owner, 30 Dec). Told here once for every scene.
 */
import { seated } from "../../../engine/acting";
import type { Actor } from "./roof-actors";

export const actSeated =
  ({
    id,
    sits = 0,
    act,
  }: Pick<Actor, "id" | "sits" | "act">): Required<Actor>["act"] =>
  (s) => {
    if (sits) seated(s, id, sits);
    act?.(s);
  };
