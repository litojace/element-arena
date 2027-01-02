/**
 * The music under a chapter's comics while they are read (owner, 2 Jan 2027:
 * "1 bài nhạc nền chill chill có thể nối lại và chạy liên tục cho những lúc
 * đọc truyện của cốt truyện đi, mỗi chương có 1 bài khác nhau"): a piece per
 * chapter, and a chapter without one is silent. What it must never do is
 * hide a sound of the page, so it goes down with the page's place
 * (comic-soundscape.ts), further while the place sounds (music/give-way.ts),
 * and is gone where a page is meant to be quiet (`withoutMusic`).
 *
 * scripts/music/story-reading/ writes each piece and cuts its file; its loop
 * and gain here are what cut.py prints. docs/story-audio/direction.md, "The
 * music while reading".
 */
import type { ReadingTrack } from "../../music/reading-song";
import type { Comic, ComicPanel } from "./comic-types";
import { placeOf, silenceOf } from "./soundscapes";
import { PLACES } from "./soundscapes/places";
import chapter1 from "../music/reading-ch1.m4a";
import chapter2 from "../music/reading-c2.m4a";
import chapter3 from "../music/reading-c3.m4a";
import chapter4 from "../music/reading-c4.m4a";
import chapter5 from "../music/reading-c5.m4a";
import chapter6 from "../music/reading-c6.m4a";
import chapter7 from "../music/reading-c7.m4a";
import finale from "../music/reading-finale.m4a";

/** What cut.py keeps of a piece (RATE there). */
const RATE = 16000;
/** `seconds` of music, after the half second of it that cut.py adds. */
const piece = (url: string, seconds: number, gain: number): ReadingTrack => ({
  url,
  gain,
  loop: { from: 0.5, to: 0.5 + seconds },
  rate: RATE,
});

/** By what a comic's id begins with. */
export const READING_MUSIC: Readonly<Record<string, ReadingTrack>> = {
  ch1: piece(chapter1, 160, 0.1158),
  ch2: piece(chapter2, 153.6, 0.1513),
  ch3: piece(chapter3, 151.5189375, 0.1399),
  ch4: piece(chapter4, 152.6276875, 0.1557),
  ch5: piece(chapter5, 160, 0.1682),
  ch6: piece(chapter6, 164.587375, 0.1784),
  ch7: piece(chapter7, 169.492625, 0.152),
  c8: piece(finale, 174.5589375, 0.1443),
};

/** What a comic is read to, and the panels it is under. */
export interface ComicMusic {
  track: ReadingTrack;
  under: ReadonlySet<ComicPanel>;
}

/** The piece a comic is read to, if its chapter has one and the comic
 *  a page for it. */
export function musicOf({ id, pages }: Comic): ComicMusic | undefined {
  const track = READING_MUSIC[id.split(".")[0]];
  const under = musicalPanels(pages.flatMap(({ panels }) => panels));
  return track && under.size ? { track, under } : undefined;
}

/** Why no music is under a panel for its own sake, if none is on purpose. */
export function withoutMusic(panel: ComicPanel): string | undefined {
  const place = placeOf(panel);
  return silenceOf(panel) ?? (place && PLACES[place].noMusic);
}

/**
 * The panels of a comic with music under them. Besides those without it for
 * their own sake: the eighth note is the one the finale's piece never plays,
 * so from that note to the comic's end there is none; and none is under a
 * panel alone among ones without, where it would come only to go again.
 */
function musicalPanels(panels: readonly ComicPanel[]): Set<ComicPanel> {
  const note = panels.findIndex(({ cues }) =>
    cues?.some(({ cue }) => cue === "eighthNote"),
  );
  const end = note < 0 ? panels.length : note;
  const has = panels.map((p, i) => i < end && !withoutMusic(p));
  const alone = (i: number) => panels.length > 1 && !has[i - 1] && !has[i + 1];
  return new Set(panels.filter((_, i) => has[i] && !alone(i)));
}
