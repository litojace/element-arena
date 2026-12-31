/**
 * The story's card in the Lobby's corner, over the Journey's
 * star (owner, 31 Dec 2026): a poster of the chapter you are in
 * (lobby-poster.ts). Styles: themes/poster/story-lobby-card.css.
 */
import { t } from "../../i18n";
import { setInner } from "../../ui/patch";
import { chapterTitle } from "../world/region-words";
import { readyChapterScene } from "./chapter-window";
import { storyPoster } from "./lobby-poster";
import type { StoryNow } from "./story-now";

/** The whole of it in words: what the poster leaves out. */
export function storyCardLabel(now: StoryNow) {
  const { order } = now.chapter;
  const at =
    now.moment === "before"
      ? t("storymap.title")
      : now.moment === "stage"
        ? `${t("storyintro.card.at", { n: order, stage: now.stage!.n })}: ${chapterTitle(order)}`
        : now.moment === "chapter"
          ? `${t("storyintro.card.next", { n: order })}: ${chapterTitle(order)}`
          : t("storyintro.card.done");
  return [
    `${t("storymap.kicker")}: ${at}`,
    now.moment !== "before" && t("storyintro.card.stars", now.stars),
    now.isNew && t("fighters.new"),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Show, change or take away the card in the corner's column. With no story
 * for this player the Lobby holds nothing of it, not even a hidden button.
 * True when it came or went: the party's row stands elsewhere then.
 */
export function syncStoryCard(
  layer: HTMLElement,
  column: HTMLElement,
  now: StoryNow | undefined,
) {
  let card = column.querySelector<HTMLButtonElement>(".story-card");
  const changed = !!card !== !!now;
  layer.classList.toggle("has-story-card", !!now);
  if (!now) {
    card?.remove();
    return changed;
  }
  if (!card) {
    card = document.createElement("button");
    card.type = "button";
    card.className = "story-card is-arriving";
    card.dataset.lobbyAction = "story";
    // It comes in once: hidden under a sheet and shown again, it is there.
    card.addEventListener("animationend", () =>
      card?.classList.remove("is-arriving"),
    );
    // The largest card first: a new player's guide, the poster, the star
    // (owner, 31 Dec 2026).
    column.querySelector(".lobby-star")!.before(card);
  }
  readyChapterScene(now.chapter);
  const label = storyCardLabel(now);
  if (card.getAttribute("aria-label") !== label) {
    card.setAttribute("aria-label", label);
    card.title = label;
  }
  setInner(card, storyPoster(now));
  return changed;
}
