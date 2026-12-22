/**
 * What an escort does before the first wave (finale.md, section 7, "The
 * first seconds of Shh"): a scene of its own moves it, and no foe comes
 * until the scene is done. Then escort.ts takes it over.
 */
import type { Fighter } from "../../../../packages/shared/src/index.js";
import type { StoryEscortId } from "../../../../packages/shared/src/story/escort.js";
import type { StorySnapshot } from "../../../../packages/shared/src/story/room-plan.js";
import { ShyStart } from "./shy/shy-start.js";

/** Made as the room starts; it may place the two of them. */
export interface EscortOpening {
  /** One tick from the bell on, at the room's time `now`: it moves the escort's fighter itself. */
  step(dt: number, now: number): void;
  /** The scene is over: the escort walks by its row, and the first wave comes. */
  readonly done: boolean;
  /** Its part of the story's snapshot, kept after it is done. */
  snapshot(): Partial<StorySnapshot>;
}
export type EscortOpeningMaker = (
  escort: Fighter,
  player: Fighter,
  now: number,
) => EscortOpening;

/** The escorts with an opening: one row each. */
export const ESCORT_OPENINGS: Partial<
  Record<StoryEscortId, EscortOpeningMaker>
> = {
  fawnfare: (escort, player, now) => new ShyStart(escort, player, now),
};
