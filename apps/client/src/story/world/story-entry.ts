/**
 * The ways into the story mode a player can see (docs/story/04-systems.md
 * on claude/story-design, section 8): PLAY's Story tile and, later, the
 * Plaza's Trailhead. Each asks `storyShown()` before it draws anything,
 * so while story screens are off (story-flag.ts, STORY_MODE_ON) no tile,
 * gate or map shows (tests/unit/story-entry.test.ts).
 *
 * The mode opens at level 7 (accepted by the owner, 17 Dec): the next
 * free level after Ranks (feature-unlocks.ts). It joins that list, with
 * its "Unlocked" sheet, when the mode is switched on for players.
 */
import { selected } from "../../app/app-state";
import { askStoryStage } from "../story-start";
import { readComic } from "../comic/read-comic";
import type { ComicAudio } from "../comic/comic-sounds";
import { storyScreensAllowed } from "../story-flag";
import { openWorldMap, type WorldMapHandle } from "./world-map";
import type { WorldLeave } from "./world-map-view";
import type { StoryApi } from "./story-state";

/** The player level the story opens at. */
export const STORY_OPENS_AT_LEVEL = 7;

/** Whether any way into the story may show in this build. */
export const storyShown = () => storyScreensAllowed();

/**
 * Whether a player of `level` still waits for the story (an unknown level,
 * before the account loads, isn't held back: featureLocked's rule).
 */
export const storyLockedAt = (level: number | undefined) =>
  level !== undefined && level < STORY_OPENS_AT_LEVEL;

/** Open the world map, wired to the game: its API, stages and comics. */
export function openStoryMap(o: {
  api: StoryApi;
  audio?: ComicAudio;
  leave: WorldLeave;
  onLeave?(to: WorldLeave): void;
}): WorldMapHandle | undefined {
  if (!storyShown()) return undefined;
  return openWorldMap(
    {
      api: o.api,
      play: (id) =>
        void askStoryStage(id).catch((error: unknown) =>
          console.error("story: could not start stage", { stage: id, error }),
        ),
      read: (id) =>
        readComic(id, o.audio).catch((error: unknown) =>
          console.error("story: could not open comic", { comic: id, error }),
        ),
      onLeave: o.onLeave,
      champion: () => selected,
    },
    { leave: o.leave },
  );
}
