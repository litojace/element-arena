/**
 * The chapter's tune under its map (music/tune-player.ts): it plays from the
 * map into the comics and back, and goes when the story is left. Looking
 * round the world doesn't change it, or the music would be cut at every tap
 * (owner, 31 Dec: "bị cắt lẹ quá thì cũng như ko"): the trail walked on does.
 */
import { tuneOf } from "../../music/chapter-tunes";
import type { StoryTune } from "../../music/tune-player";
import { comicById } from "../comic/comics";
import { openingMood } from "../comic/comic-music";

/** What the map shows. */
export interface MapHeard {
  /** The open chapter picked. */
  chapter: string;
  /** Its trail is walked on, not the world looked at. */
  trail: boolean;
  /** The unread comic the trail leads to now, if one does. */
  waiting: string | null;
}

export class MapTune {
  constructor(private readonly tune: StoryTune | undefined) {}

  /** The map just drew this. */
  shows({ chapter, trail, waiting }: MapHeard) {
    const { tune } = this;
    if (!tune || (tune.tune && !trail)) return;
    const id = tuneOf(chapter);
    if (!id) {
      if (tune.tune) tune.end();
      return;
    }
    // The story's first comic opens in silence: so does the map before it.
    const comic = waiting === null ? undefined : comicById(waiting);
    const quiet = comic && openingMood(comic) === "silent";
    tune.play(id, quiet ? "silent" : "calm");
  }

  /** A stage starts: nothing plays until its fight's song. */
  toFight() {
    if (this.tune?.tune) this.tune.end(true);
  }

  /** Out of the story, or its stage didn't start: the Lobby's song again. */
  leave() {
    this.tune?.end();
  }
}
