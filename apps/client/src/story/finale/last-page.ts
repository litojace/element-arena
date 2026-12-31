/**
 * What the press of First Tussle's button opens (docs/story/finale.md, "After
 * T5"): panel 17 and the pages after it, out of the fight itself, then that
 * evening, and only then the stage's results.
 *
 * The first page is made ready behind the stage's loading screen
 * (battle/battle-renderer.ts, matchWarm), so nothing is painted in the fight.
 * It opens by itself until it has been read once, as every comic does
 * (world/comics-read.ts); played again, the note goes straight to the
 * results, and both comics are on the map.
 */
import type { CharacterId, Snapshot } from "@arena/shared";
import { onStateChange } from "../../app/app-state";
import { reducedMotion } from "../../reduced-motion";
import type { ComicResult, PreparedComic } from "../comic/comic-screen";
import type { Comic } from "../comic/comic-types";
import { FINALE_BUMP } from "../comic/chapters/finale-bump";
import { FINALE_EVENING } from "../comic/chapters/finale-evening";
import type { FloorAudio } from "../floor/floor-drawing";
import { comicClosed } from "../openings/opening-heard";
import { loadStoryScreens } from "../load-screens";
import { storyScreensAllowed } from "../story-flag";
import { comicsRead, markComicRead } from "../world/comics-read";
import { openTouchLight, type ScreenPoint } from "./touch-light";

/** The stage whose last press opens it. */
const { after: STAGE } = FINALE_BUMP.place as { after: string };

/** That evening is painted while the pages after the first are read, or the
 *  fight would stand there for seconds between the two comics. (The first
 *  plays on out of the fight: nothing is done beside it.) */
const readyEvening = (page: number) =>
  void loadStoryScreens().then(({ prepareComic }) => {
    if (page > 0) prepareComic(FINALE_EVENING.id);
  });

/** What it needs of the battle it opens out of. */
export interface LastPageBattle {
  audio: FloorAudio;
  /** Draw the battle again: a finished room may send no more snapshots. */
  redraw: () => void;
}

class LastPage {
  /** The room it was made for, and whether that is over (made, or failed). */
  private room?: { code: string; made: boolean };
  private page?: PreparedComic;
  private battle?: LastPageBattle;
  /** From the light until the last comic closes: the results wait. */
  private reading = false;
  private unfollow?: () => void;

  /** Whether a page is there for the press to open. */
  get made() {
    return !!this.page;
  }
  get open() {
    return this.reading;
  }

  /**
   * Is this stage's page ready, or has it none to wait for? Asked again and
   * again while the room loads: the first time begins it.
   */
  readyFor(
    state: Snapshot,
    champion: CharacterId | undefined,
    battle: LastPageBattle,
  ) {
    if (state.story?.stageId !== STAGE || !champion) return true;
    if (this.room?.code === state.code) return this.room.made;
    this.drop();
    if (!storyScreensAllowed() || comicsRead().has(FINALE_BUMP.id)) {
      this.room = { code: state.code, made: true };
      return true;
    }
    const room: { code: string; made: boolean } = {
      code: state.code,
      made: false,
    };
    this.room = room;
    // Left unread, it goes with its room.
    this.unfollow = onStateChange((next) => {
      if (next?.code !== room.code) this.drop();
    });
    this.make(FINALE_BUMP, champion, battle, () => this.room === room)
      .catch((error: unknown) =>
        console.error("last page: could not be made", { stage: STAGE, error }),
      )
      .finally(() => (room.made = true));
    return false;
  }

  /** Make `comic` the page; let go when it is no longer wanted by then. */
  private async make(
    comic: Comic,
    champion: CharacterId,
    battle: LastPageBattle,
    wanted: () => boolean,
  ) {
    const { asYou, buildComic } = await loadStoryScreens();
    // (Whole: nothing of it is painted while the fight goes on.)
    const you = asYou(champion);
    const page = await buildComic(comic, you, battle.audio, { whole: true });
    if (!wanted()) return page.drop();
    this.page = page;
    this.battle = battle;
  }

  /** Out of the light where the two touch, on the screen as it is by now. */
  openAt(at: ScreenPoint) {
    const { page, battle } = this;
    if (!page || !battle) return;
    this.page = undefined;
    this.reading = true;
    openTouchLight(at, reducedMotion(), () => {
      page
        .show({ carried: true, turned: readyEvening })
        .then((result) => this.readOn(result, battle.audio))
        .catch((error: unknown) =>
          console.error("last page: didn't open", {
            comic: FINALE_BUMP.id,
            error,
          }),
        )
        .finally(() => {
          this.reading = false;
          battle.redraw();
        });
    });
  }

  /** Read to its end, that evening follows; skipped, it waits on the map. */
  private async readOn(result: ComicResult, audio: FloorAudio) {
    comicClosed(FINALE_BUMP.id, result.skipped);
    markComicRead(FINALE_BUMP.id);
    const { readComic, dropPrepared } = await loadStoryScreens();
    if (result.skipped) return dropPrepared();
    await readComic(FINALE_EVENING.id, audio);
    markComicRead(FINALE_EVENING.id);
  }

  private drop() {
    this.unfollow?.();
    this.unfollow = undefined;
    this.page?.drop();
    this.page = undefined;
    this.room = undefined;
  }
}
export const lastPage = new LastPage();
