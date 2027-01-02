/**
 * The music under a chapter's comics while they are read (owner, 2 Jan 2027:
 * "1 bài nhạc nền chill chill có thể nối lại và chạy liên tục cho những lúc
 * đọc truyện của cốt truyện đi, mỗi chương có 1 bài khác nhau"): a piece per
 * chapter, and a chapter without one is silent. What it must never do is
 * hide a sound of the page, so it goes down with the page's place
 * (comic-soundscape.ts), further while the place sounds (music/give-way.ts),
 * and is gone where a page is meant to be quiet (music-rests.ts).
 *
 * scripts/music/story-reading/ writes each piece and cuts its file; its loop
 * and gain here are what cut.py prints. docs/story-audio/direction.md, "The
 * music while reading".
 */
import type { ReadingTrack } from "../../music/reading-song";
import type { Comic } from "./comic-types";
import { withoutMusic } from "./music-rests";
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
  ch1: piece(chapter1, 160, 0.0546),
  ch2: piece(chapter2, 153.6, 0.0714),
  ch3: piece(chapter3, 151.5189375, 0.066),
  ch4: piece(chapter4, 152.6276875, 0.0734),
  ch5: piece(chapter5, 160, 0.0793),
  ch6: piece(chapter6, 164.587375, 0.0841),
  ch7: piece(chapter7, 169.492625, 0.0717),
  c8: piece(finale, 174.5589375, 0.0681),
};

/** The piece a comic is read to, if its chapter has one and the comic a page
 *  for it. */
export function musicOf({ id, pages }: Comic): ReadingTrack | undefined {
  const musical = pages.some((page) =>
    page.panels.some((p) => !withoutMusic(p)),
  );
  return musical ? READING_MUSIC[id.split(".")[0]] : undefined;
}
