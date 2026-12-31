/**
 * What a chapter is called on the map, its cards, its prizes and the
 * Notebook. The one without a Keeper is the finale: it goes by its name
 * (stage-label.ts), never by a number.
 */
import type { StoryChapter } from "../../../../../packages/shared/src/story/types";
import { t } from "../../i18n";
import { elementName } from "../../ui/components";
import { finaleLabel } from "../stage-label";
import { chapterTitle } from "./region-words";

/** The small line on top: "Chapter 1 · Earth", or "Finale". */
export const chapterLabel = (
  chapter: Pick<StoryChapter, "order" | "element" | "keeper">,
) =>
  chapter.keeper
    ? t("storymap.chapter", {
        n: chapter.order,
        element: elementName(chapter.element),
      })
    : finaleLabel();

/** Its title: "A Mountain Doesn't Ask", "The Eighth Note". */
export const chapterName = (chapter: Pick<StoryChapter, "order" | "keeper">) =>
  chapter.keeper ? chapterTitle(chapter.order) : t("story.finale.title");
