/**
 * The Notebook's "So far": two lines for each chapter the player has
 * finished, newest first, for whoever comes back and forgot. A chapter's
 * lines are `story.sofar.<chapter>.one` and `.two`
 * (i18n/areas/story/c<n>-sofar.ts). One without them, or not finished yet,
 * isn't there at all; with none, the Notebook has no such page.
 */
import type { StoryChapter } from "../../../../../packages/shared/src/story/types";
import { t, translated } from "../../i18n";
import { esc } from "../../ui/components";
import { chapterTitle, noteOf } from "./region-words";
import type { RegionCard } from "./world-model";

export interface SoFar {
  card: RegionCard;
  chapter: StoryChapter;
  lines: string[];
}

/** What the player has lived through, newest first. */
export function soFar(
  cards: readonly RegionCard[],
  say: (key: string) => string = (key) => translated(key, ""),
): SoFar[] {
  return cards
    .flatMap((card) => {
      const { status } = card;
      if (status.kind !== "open" || !status.state.done) return [];
      const { chapter } = status;
      const lines = ["one", "two"]
        .map((n) => say(`story.sofar.${chapter.id}.${n}`))
        .filter(Boolean);
      return lines.length ? [{ card, chapter, lines }] : [];
    })
    .sort((a, b) => b.chapter.order - a.chapter.order);
}

/** Its place in the Notebook's row, before the chapters' notes. */
export const soFarChip = (pressed: boolean) =>
  `<button type="button" class="wm-sofar-chip" data-wm-sofar aria-pressed="${pressed}">${esc(t("storymap.book.sofar"))}</button>`;

/** The page: each chapter's stamp, its title and its lines. */
export function soFarPage(
  told: readonly SoFar[],
  look: {
    /** Over a chapter's title ("Chapter 1 · Earth"). */
    kick: (chapter: StoryChapter) => string;
    /** The chapter's note, as in the row over the page. */
    color: (card: RegionCard) => string;
  },
) {
  const rows = told.map(
    ({ card, chapter, lines }) =>
      `<li data-sofar="${esc(chapter.id)}" style="--k:${look.color(card)}"><span class="wm-stamp is-got" aria-hidden="true"><b>${esc(noteOf(chapter.order))}</b></span><div><small class="wm-sub">${esc(look.kick(chapter))}</small><h4 class="wm-card-title">${esc(chapterTitle(chapter.order))}</h4>${lines.map((line) => `<p>${esc(line)}</p>`).join("")}</div></li>`,
  );
  return `<ol class="wm-sofar">${rows.join("")}</ol>`;
}
