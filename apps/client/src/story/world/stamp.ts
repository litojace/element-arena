/**
 * A chapter's stamp in the Notebook: its note, in a dashed ring until the
 * chapter is finished, then on gold. The finale's is DO as well, so it is on
 * its own colour instead: nobody takes it for chapter 1's.
 * Styles: themes/poster/story-map.css (`.wm-stamp`).
 */
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import { noteOf } from "./region-words";

export function stampMarkup(o: {
  /** The chapter's place in the story, and whether it has a Keeper. */
  order: number;
  keeper: string | null;
  /** It is finished. */
  got: boolean;
  /** Its colour, as CSS writes it. */
  color: string;
}) {
  const state = `${o.got ? " is-got" : ""}${o.keeper ? "" : " is-finale"}`;
  return `<span class="wm-stamp${state}" style="--k:${o.color}" aria-hidden="true"><b>${esc(noteOf(o.order, o.got))}</b></span>`;
}

/** The line under it: that it is the player's, or how to get it. */
export const stampLine = (keeper: string | null, got: boolean) =>
  t(
    got
      ? "storymap.book.stamp.got"
      : keeper
        ? "storymap.book.stamp.todo"
        : "storymap.book.stamp.todoFinale",
  );
