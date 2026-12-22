/** Every floor game, by its stage kind: a new one adds its file and a line here. */
import type { StoryFloorGameId } from "../../../../../packages/shared/src/story/types.js";
import { firstTussle } from "./first-tussle.js";
import type { FloorGameMaker } from "./floor-game.js";
import { octave } from "./octave/octave.js";

export const FLOOR_GAMES: Record<StoryFloorGameId, FloorGameMaker> = {
  medley: octave,
  "first-tussle": firstTussle,
};
