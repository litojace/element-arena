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

/** What cut.py keeps of a piece (RATE there). */
const RATE = 16000;
/** `seconds` of music, after the half second of it that cut.py adds. */
const loop = (seconds: number) => ({ from: 0.5, to: 0.5 + seconds });

/** By what a comic's id begins with. */
export const READING_MUSIC: Readonly<Record<string, ReadingTrack>> = {
  ch1: { url: chapter1, gain: 0.1158, loop: loop(160), rate: RATE },
};

/** The piece a comic is read to, if its chapter has one. */
export const musicOf = ({ id }: Comic): ReadingTrack | undefined =>
  READING_MUSIC[id.split(".")[0]];

/** Why no music is under a panel, if none is on purpose. */
export function withoutMusic(panel: ComicPanel): string | undefined {
  const place = placeOf(panel);
  return (
    silenceOf(panel) ?? panel.sound?.noMusic ?? (place && PLACES[place].noMusic)
  );
}
