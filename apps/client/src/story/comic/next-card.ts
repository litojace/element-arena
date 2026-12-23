/**
 * What comes next: a chapter's last page, the next Keeper as a shape only
 * (a painted picture: scenery/paint/<keeper>-shape.ts) and one quiet sound.
 * Its words are every chapter's (comic-caption.ts, nextChapterPage).
 */
import { nextChapterPage } from "./comic-caption";
import type { ComicPage, ComicPanel } from "./comic-types";
import type { ComicCue } from "./cues";

export interface NextCard {
  /** The next chapter's number, and its colour. */
  chapter: number;
  element: ComicPanel["element"];
  /** The Keeper's shape, and how tall it stands (% of the panel). */
  picture: string;
  height: number;
  cue: ComicCue;
  volume?: number;
}

export const nextCard = (next: NextCard): ComicPage =>
  nextChapterPage(next.chapter, {
    backdrop: "close",
    element: next.element,
    width: 1,
    ms: 2500,
    cues: [{ at: 200, cue: next.cue, volume: next.volume }],
    camera: {
      from: { x: 0, y: 0, zoom: 1.02 },
      to: { x: 0, y: 0, zoom: 1.08 },
      ms: 2500,
    },
    props: [
      {
        picture: next.picture,
        spot: { x: 50, bottom: 6, height: next.height },
      },
    ],
    actors: [],
  });
