/**
 * A panel's caption: its own line, or the chapter that comes next
 * (next-chapter.ts), whose words depend on what the player can open now.
 */
import type { ComicPage, ComicPanel } from "./comic-types";
import { nextChapterCaption } from "../next-chapter";

export interface Caption {
  text: string;
  /** Its message key (the page keeps it for tests). */
  line: string;
}

/** `words` gives a line in the player's language. */
export function panelCaption(
  panel: Pick<ComicPanel, "caption" | "nextChapter">,
  words: (line: string) => string,
): Caption | undefined {
  if (panel.nextChapter) return nextChapterCaption(panel.nextChapter);
  return panel.caption && { text: words(panel.caption), line: panel.caption };
}

/** The last page's panel in every chapter: close, and slowly closer. */
const NEXT_PANEL = {
  backdrop: "close",
  width: 1,
  ms: 2500,
  camera: {
    from: { x: 0, y: 0, zoom: 1.02 },
    to: { x: 0, y: 0, zoom: 1.08 },
    ms: 2500,
  },
  actors: [],
  captionAt: 500,
} satisfies ComicPanel;

/**
 * A chapter's last page, the same in every chapter: what comes next. The
 * chapter gives only its own of the panel: the next one's `element`, its
 * Keeper's shape (`props`) and a sound (`cues`).
 */
export const nextChapterPage = (
  chapter: number,
  own: Partial<Omit<ComicPanel, "caption" | "nextChapter">> = {},
): ComicPage => ({
  id: "next",
  panels: [{ ...NEXT_PANEL, ...own, nextChapter: chapter }],
});
