/**
 * The ways into the story mode a player can see (docs/story/04-systems.md
 * on claude/story-design, section 8): PLAY's story card, the
 * Plaza's Trailhead. Each asks `storyShown()` before it draws anything,
 * so while story screens are off (story-flag.ts, STORY_MODE_ON) no tile,
 * gate or map shows (tests/unit/story-entry.test.ts).
 *
 * The mode opens at level 7 (accepted by the owner, 17 Dec): the next
 * free level after Ranks (feature-unlocks.ts). It joins that list, with
 * its "Unlocked" sheet, when the mode is switched on for players.
 */
import { selected } from "../../app/app-state";
import { toast } from "../../app/toast";
import { t } from "../../i18n";
import { askStoryStage } from "../story-start";
import { loadStoryScreens } from "../load-screens";
import type { FilmAudio } from "../premiere/film-player";
import { replayPremiere } from "../premiere/replay";
import { storyScreensAllowed } from "../story-flag";
import { clearMapOrigin, setMapOrigin } from "./map-return";
import type { WorldLeave } from "./world-map-view";
import type { StoryApi } from "./story-state";

/** The player level the story opens at. */
export const STORY_OPENS_AT_LEVEL = 7;

/** Whether any way into the story may show, to whoever is signed in. */
export const storyShown = () => storyScreensAllowed();

/**
 * Whether a player of `level` still waits for the story (an unknown level,
 * before the account loads, isn't held back: featureLocked's rule).
 */
export const storyLockedAt = (level: number | undefined) =>
  level !== undefined && level < STORY_OPENS_AT_LEVEL;

export interface StoryMapOptions {
  api: StoryApi;
  audio?: FilmAudio;
  leave: WorldLeave;
  onLeave?(to: WorldLeave): void;
  /** Back from this stage's results: open on its chapter's trail. */
  from?: string;
}

/**
 * Open the world map, wired to the game: its API, stages and comics. A
 * stage it starts remembers it (map-return.ts), so the stage's results
 * can open it again the same way.
 */
export async function openStoryMap(o: StoryMapOptions): Promise<void> {
  if (!storyShown()) return;
  const screens = await loadStoryScreens().catch((error: unknown) =>
    console.error("story: its screens didn't load", { from: o.from, error }),
  );
  if (!screens) {
    // Offline, or a new version is out: back to where the map was opened.
    toast(t("hub.toast.didntWork"), "error");
    clearMapOrigin();
    o.onLeave?.(o.leave);
    return;
  }
  const { openWorldMap, readComic, prepareComic, dropPrepared, ComicDropped } =
    screens;
  openWorldMap(
    {
      api: o.api,
      play: (id, encore) => {
        setMapOrigin((from) => void openStoryMap({ ...o, from }));
        void askStoryStage(id, encore).catch((error: unknown) =>
          console.error("story: could not start stage", {
            stage: id,
            encore,
            error,
          }),
        );
      },
      read: (id, opening) =>
        readComic(id, o.audio, opening).catch((error: unknown) => {
          if (error instanceof ComicDropped) return;
          console.error("story: could not open comic", { comic: id, error });
        }),
      film: (opening) => replayPremiere(o.audio, opening),
      comesNext: (id) => (id ? prepareComic(id) : dropPrepared()),
      onLeave: (to) => {
        clearMapOrigin();
        o.onLeave?.(to);
      },
      champion: () => selected,
    },
    { leave: o.leave, from: o.from },
  );
}
