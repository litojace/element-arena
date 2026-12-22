/**
 * The comic's song (ComicSong in comic-types.ts; owner, 21 Dec: "Nhạc từ
 * lúc KRUMP"): none under the opening's first panels, where the sour note
 * is the hook, then one of the owner's recordings from the burst's KRUMP,
 * under the burst and the reply, through the music bus (audio.ts
 * `cueSong`). The scene's song stays held while the comic is open
 * (comic-cues.ts) and comes back as this one fades when the comic closes.
 *
 * Which page's song plays is the reader's (`songPage`); this only starts
 * and ends it. It starts as its page's first panel plays (never on a step
 * back onto that page, which keeps one already playing), `at` ms in, and
 * only if its recording is already decoded: it is asked for as the comic
 * opens, so nothing is fetched or decoded when the KRUMP hits.
 */
import type { MusicTheme } from "../../music-files";
import { songPage, type ReaderState } from "./comic-reader";
import type { Comic, ComicPage } from "./comic-types";

/** What the comic's song plays through: the game's AudioManager. */
export interface ComicMusicAudio {
  /** Fetch and decode recordings ahead (a comic asks as it opens). */
  prepare(themes: readonly MusicTheme[]): void;
  /** Play a decoded recording from `from` s, `volume` of its level. */
  cueSong(theme: MusicTheme, from: number, volume: number): boolean;
  /** The cued song fades out. */
  endSong(): void;
}

export class ComicMusic {
  /** The page whose song is playing, or about to (its start is timed). */
  private page?: ComicPage;
  private start?: ReturnType<typeof setTimeout>;
  private startNow?: () => void;

  constructor(
    private readonly comic: Comic,
    private readonly audio: ComicMusicAudio | undefined,
  ) {
    const themes = [
      ...new Set(comic.pages.flatMap((p) => (p.song ? [p.song.theme] : []))),
    ];
    if (themes.length) audio?.prepare(themes);
  }

  /**
   * Where reading is now; `fresh` when its newest panel just began to play
   * (not a redraw, nor a step back onto a page already shown).
   */
  follow(state: ReaderState, fresh: boolean) {
    const want = songPage(this.comic, state);
    if (want === this.page) return;
    this.end();
    const song = want?.song;
    if (!want || !song || !fresh) return;
    // Its page's first panel is the one playing: the song comes in on cue.
    if (this.comic.pages[state.page] !== want || state.shown !== 1) return;
    this.page = want;
    const begin = () => {
      this.start = this.startNow = undefined;
      this.audio?.cueSong(song.theme, song.from, song.volume);
    };
    this.startNow = begin;
    this.start = setTimeout(begin, song.at);
  }

  /** A tap finished the panel's motion: a song still to come starts now. */
  hurry() {
    if (!this.startNow) return;
    clearTimeout(this.start);
    this.startNow();
  }

  /** The comic closes: the song fades as the scene's comes back. */
  close() {
    this.end();
  }

  private end() {
    if (!this.page) return;
    const started = !this.startNow;
    clearTimeout(this.start);
    this.start = this.startNow = undefined;
    this.page = undefined;
    if (started) this.audio?.endSong();
  }
}
