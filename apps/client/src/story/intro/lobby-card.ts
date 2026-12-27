/**
 * The story's card in the Lobby's corner, right under the Journey's star
 * and exactly its size (owner, 27 Dec 2026: design A, "nhưng kích cỡ bằng
 * journey đi cho gọn đẹp"): the chapter's lead at a window, one short word
 * and the stars. Styles: themes/poster/story-card.css.
 */
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { newTag } from "../../new-marks/marks";
import { esc } from "../../ui/components";
import { setInner } from "../../ui/patch";
import { chapterTitle } from "../world/region-words";
import { leadWindow } from "./chapter-window";
import type { StoryNow } from "./story-now";

/** The one short word the card has room for. */
const word = (now: StoryNow) => {
  if (now.moment === "before") return t("storymap.kicker");
  if (now.moment === "stage")
    return t("storyintro.card.stage", {
      chapter: now.chapter.order,
      n: now.stage!.n,
    });
  return t("storyintro.card.chapter", { n: now.chapter.order });
};
const stars = (now: StoryNow) =>
  now.moment === "before"
    ? ""
    : `<span class="story-card-stars">${menuIcon("star")}<i>${now.stars.won}</i></span>`;

/** The whole of it in words: what the small card leaves out. */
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

export const storyCardMarkup = (now: StoryNow) =>
  `${leadWindow(now.chapter)}<span class="story-card-words"><b>${esc(word(now))}</b>${stars(now)}</span>${now.isNew ? newTag() : ""}`;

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
    column.append(card);
  }
  const label = storyCardLabel(now);
  if (card.getAttribute("aria-label") !== label) {
    card.setAttribute("aria-label", label);
    card.title = label;
  }
  card.dataset.moment = now.moment;
  setInner(card, storyCardMarkup(now));
  return changed;
}
