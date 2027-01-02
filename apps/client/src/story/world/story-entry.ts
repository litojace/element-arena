/**
 * The ways into the story mode a player can see (docs/story/04-systems.md
 * on claude/story-design, section 8): PLAY's story card, the
 * Plaza's Trailhead. Each asks `storyShown()` before it draws anything,
 * so until the server has opened the story to this account (story-flag.ts)
 * no tile, gate or map shows (tests/unit/story-entry.test.ts).
 *
 * The mode opens at level 2, right after the first win (the owner, 1 Jan
 * 2027): a row of feature-unlocks.ts like every other.
 */
import { selected } from "../../app/app-state";
import { toast } from "../../app/toast";
import { featureLocked } from "../../feature-unlocks";
import { t } from "../../i18n";
import { askStoryStage } from "../story-start";
import { loadStoryScreens, storyScreensHere } from "../load-screens";
import type { FilmAudio } from "../premiere/film-player";
import { replayPremiere } from "../premiere/replay";
import { storyClosed } from "../server-word";
import { storyScreensAllowed } from "../story-flag";
import { storyLeft, toTheNextScreen } from "../story-in-front";
import { coverTheMap } from "./map-cover";
import { clearMapOrigin, setMapOrigin } from "./map-return";
import type { WorldLeave } from "./world-map-view";
import type { StoryApi } from "./story-state";

/** Whether any way into the story may show, to whoever is signed in. */
export const storyShown = () => storyScreensAllowed();

/**
 * Whether a player of `level` still waits for the story (an unknown level,
 * before the account loads, isn't held back: featureLocked's rule).
 */
export const storyLockedAt = (level: number | undefined) =>
  featureLocked("story", level);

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
  // Their tap is answered at once: clouds with a way out, until the code is in.
  const cover = storyScreensHere() ? undefined : coverTheMap(o.leave);
  const screens = await toTheNextScreen(() =>
    cover ? Promise.race([loadStoryScreens(), cover.left]) : loadStoryScreens(),
  ).catch((error: unknown) => {
    console.error("story: its screens didn't load", { from: o.from, error });
    // Offline, or a new version is out.
    toast(t("hub.toast.didntWork"), "error");
  });
  if (!screens) {
    // Back to where the map was opened.
    cover?.lift();
    clearMapOrigin();
    o.onLeave?.(o.leave);
    storyLeft();
    return;
  }
  cover?.handOver();
  const { openWorldMap, readComic, prepareComic, dropPrepared, ComicDropped } =
    screens;
  openWorldMap(
    {
      api: o.api,
      play: (id, encore) => {
        setMapOrigin((from) => void openStoryMap({ ...o, from }));
        void toTheNextScreen(() => askStoryStage(id, encore)).catch(
          (error: unknown) =>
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
      closed: () => {
        storyClosed();
        if (storyShown()) return false;
        toast(t("storymap.closed"), "warn");
        return true;
      },
      champion: () => selected,
    },
    { leave: o.leave, from: o.from, waited: !!cover },
  );
}
