/**
 * The chapter's tune in its comics (music/chapter-tunes.ts; owner, 31 Dec:
 * "nếu thêm nhạc nền vào mà bị cắt lẹ quá thì cũng như ko"). The map plays it
 * already: a comic opens on it, changes only its mood, where a page says so
 * (PanelSound.music), and leaves it playing. A comic opened without the map
 * plays it for as long as it is open. A chapter with no tune yet has none.
 *
 * The mood is where the reader is, not what was heard on the way: a step
 * back brings back the page's own. Under a note, a blow or an effect the
 * tune gives way (giving-way.ts); it never stops for one.
 */
import { tuneOf, type Mood, type TuneId } from "../../music/chapter-tunes";
import type { StoryTune } from "../../music/tune-player";
import { panelCues } from "./comic-cues";
import { panelsBefore, type ReaderState } from "./comic-reader";
import type { Comic, ComicPanel } from "./comic-types";
import { rungOf, type Rung } from "./cues/rungs";
import { COMIC_CUES, type ComicCue } from "./cues";
import {
  GivingWay,
  UNDER_NOTE,
  quietStretches,
  type Quiet,
} from "./giving-way";

/** How a comic is before a page of it says otherwise. */
const AT_FIRST: Mood = "calm";

/** What the tune does under a sound that is no note: how far down (4 and
 *  8 dB), for how long (ms), how fast (s). */
const UNDER: Partial<
  Record<Rung, Omit<Quiet, "from" | "to"> & { ms: number }>
> = {
  effect: { level: 0.63, ms: 450, down: 0.08, back: 0.5 },
  hit: { level: 0.4, ms: 500, down: 0.06, back: 1 },
};
const LEAD_MS = 60;
/**
 * And under a note of the plot: 8 dB under one that stands on a rung of its
 * own, 12 dB under the faint ones ("mm"). At 24 dB, as a place does, it was
 * gone for ten seconds at a time where notes follow each other ("One Night").
 */
const underNote = (cue: ComicCue) =>
  rungOf(cue) === "note" || rungOf(cue) === "plot" ? 0.4 : 0.25;

/** When the tune gives way in a panel, and how far. */
export function tuneStretches(panel: ComicPanel): Quiet[] {
  const deep = quietStretches(panel, underNote).map((q) => ({
    ...q,
    // It sinks under a hush, and never stops for one.
    level: Math.max(q.level, UNDER_NOTE),
    back: 1.5,
  }));
  const sounds = panelCues(panel).flatMap(([at, cue]) => {
    const under = UNDER[rungOf(cue)];
    if (!under || COMIC_CUES[cue].clear) return [];
    const { ms, ...how } = under;
    return [{ from: at - LEAD_MS, to: at + ms, ...how }];
  });
  return [...deep, ...sounds];
}

/** The mood a comic's newest panel opens in. */
export function moodBefore(comic: Comic, state: ReaderState): Mood {
  const turns = panelsBefore(comic, state).flatMap(
    (panel) => panel.sound?.music ?? [],
  );
  return turns.at(-1)?.mood ?? AT_FIRST;
}

/** The mood a comic opens in: what plays before it gives way to that. */
export const openingMood = ({ pages: [first] }: Comic): Mood => {
  const music = first?.panels[0]?.sound?.music;
  return music && !music.at ? music.mood : AT_FIRST;
};

export class ComicMusic {
  /** Its chapter's, if it has one. */
  private readonly id: TuneId | undefined;
  /** The comic began it, so it ends it. */
  private readonly mine: boolean = false;
  private readonly giving?: GivingWay;
  private turn?: { now: () => void; timer: ReturnType<typeof setTimeout> };

  constructor(
    private readonly comic: Comic,
    private readonly tune: StoryTune | undefined,
  ) {
    this.id = tune && tuneOf(comic.id.split(".")[0]);
    if (!tune || !this.id) return;
    this.giving = new GivingWay((level, s) => tune.level(level, s));
    this.mine = tune.tune === undefined;
    tune.play(this.id, openingMood(comic));
  }

  /** The newest panel just began to play; true when music is heard in it. */
  play(state: ReaderState): boolean {
    const { tune } = this;
    if (!tune || !this.id) return false;
    this.drop();
    const panel = this.comic.pages[state.page].panels[state.shown - 1];
    const music = panel.sound?.music;
    const before = moodBefore(this.comic, state);
    if (!music) tune.mood(before);
    else if (!music.at) tune.mood(music.mood);
    else {
      tune.mood(before);
      const now = () => {
        this.turn = undefined;
        tune.mood(music.mood);
      };
      this.turn = { now, timer: setTimeout(now, music.at) };
    }
    this.giving?.play(tuneStretches(panel));
    const heard = (mood: Mood) => mood !== "silent";
    return music?.at
      ? heard(before) || heard(music.mood)
      : heard(music?.mood ?? before);
  }

  /** A tap finished the panel's motion: a turn still to come is now. */
  hurry() {
    const { turn } = this;
    this.drop();
    turn?.now();
    this.giving?.hurry();
  }

  /** The comic closes: the map goes on with the tune, calm. */
  close() {
    this.drop();
    this.giving?.stop();
    if (!this.id) return;
    this.tune?.level(1, 1);
    if (this.mine) this.tune?.end();
    else this.tune?.mood(AT_FIRST);
  }

  private drop() {
    clearTimeout(this.turn?.timer);
    this.turn = undefined;
  }
}
