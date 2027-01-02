/**
 * What a story stage's results can do: play the stage again, or leave (back
 * to the world map when the stage was started there, world/map-return.ts;
 * else to the Lobby). Handed over once by main.ts.
 */
import type { CueId } from "../sfx-recipes";
import { SAVE_WAIT_MS, whenStorySaveEnds } from "./story-result-store";
import { toTheNextScreen } from "./story-in-front";
import { hasMapOrigin, returnToStoryMap } from "./world/map-return";

/** What the sheet's buttons do, handed over once by main.ts. */
export interface StoryResultsDeps {
  /**
   * Out of the room (room/leave.ts; false: to the Lobby, not the Raids
   * screen). True once out.
   */
  leave: (returnToHub?: boolean) => Promise<boolean>;
  /** Ask for a stage again (story-start.ts). */
  askStage: (stageId: string, encore: boolean) => Promise<unknown>;
  /** Play a sound effect (audio.ts cue): a star's ting. */
  chime: (id: CueId) => void;
}
let deps: StoryResultsDeps | undefined;
export function bindStoryResults(given: StoryResultsDeps) {
  deps = given;
}

let starting = false;
/** Play again: out of this room, then the same stage (and Encore) again. */
export async function playAgain(stageId: string, encore: boolean) {
  if (starting || !deps) return;
  starting = true;
  try {
    const { leave, askStage } = deps;
    await toTheNextScreen(async () => {
      await leave(false);
      await askStage(stageId, encore);
    });
  } finally {
    starting = false;
  }
}

let leaving = false;
/**
 * Leave: out of this room, then back on the map it was started from. A
 * win waits on its sheet ("Saving your stars…") for the save first, so
 * the map shows the stage's new stars and picks the next stop.
 */
export async function leaveStage(code: string, stageId: string, won: boolean) {
  if (leaving || !deps) return;
  leaving = true;
  try {
    if (won && hasMapOrigin() && !(await whenStorySaveEnds(code)))
      console.warn("story: the save didn't end before the map opened", {
        room: code,
        stage: stageId,
        waitedMs: SAVE_WAIT_MS,
      });
    const { leave } = deps;
    await toTheNextScreen(async () => {
      if (await leave(false)) returnToStoryMap(stageId);
    });
  } finally {
    leaving = false;
  }
}

/** Plays a sound of the results. */
export const chime = (id: CueId) => deps?.chime(id);
