/**
 * What comes next: a chapter's last page, the next Keeper as a shape only
 * (a painted picture: scenery/paint/<keeper>-shape.ts), its chapter's title
 * and one quiet sound.
 */
import type { MessageKey } from "../../i18n";
import type { ComicPage, ComicPanel } from "./comic-types";
import type { ComicCue } from "./cues";

export interface NextCard {
  /** The next chapter's colour. */
  element: ComicPanel["element"];
  /** The Keeper's shape, and how tall it stands (% of the panel). */
  picture: string;
  height: number;
  /** "Chapter 2 · … · Coming soon". */
  caption: MessageKey;
  cue: ComicCue;
  volume?: number;
}

export function nextCard(next: NextCard): ComicPage {
  return {
    id: "next",
    panels: [
      {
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
        caption: next.caption,
        captionAt: 500,
      },
    ],
  };
}
