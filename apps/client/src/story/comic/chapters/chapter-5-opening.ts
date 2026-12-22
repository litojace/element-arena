/**
 * Chapter 5's opening comic, before its first stage (T1): panels 0 to 4a of
 * docs/story/chapter-5.md on claude/story-design. Only its place on the
 * trail so far (the trail's painting needs its stop): its panels come with
 * the comic itself.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_5_OPENING: Comic = {
  id: "ch5.opening",
  place: { before: "c5-t1" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    {
      id: "arrival",
      panels: [
        {
          backdrop: "promenade-wide",
          width: 1,
          ms: 4500,
          actors: [],
          caption: "story.ch5.opening.place",
        },
      ],
    },
  ],
};
