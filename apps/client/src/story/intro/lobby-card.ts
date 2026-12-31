/**
 * The story's card in the Lobby's corner, right under the Journey's star
 * and exactly its size (owner, 27 Dec 2026: "nhưng kích cỡ bằng journey đi
 * cho gọn đẹp"; then, of four designs, C: "uh làm theo C đi"): the premiere's
 * night, a lamp a chapter on its string, the story's name, and where you are
 * with your stars. Styles: themes/poster/story-card.css.
 */
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { newTag } from "../../new-marks/marks";
import { esc } from "../../ui/components";
import { setInner } from "../../ui/patch";
import { chapterTitle } from "../world/region-words";
import { nightPicture, readyChapterScene } from "./chapter-window";
import { nightLamps } from "./night-lamps";
import { panelAsked, panelMarkup } from "./panel/panel";
import type { StoryNow } from "./story-now";

/** Where you are, in the two short words there is room for, and your stars;
 *  nothing before the first stage. */
const at = (now: StoryNow) => {
  if (now.moment === "before") return "";
  const place =
    now.moment === "stage"
      ? t("storyintro.card.stage", { n: now.stage!.n })
      : t("storyintro.card.chapter", { n: now.chapter.order });
  return `<span class="story-card-at"><em>${esc(place)}</em>${menuIcon("star")}<i>${now.stars.won}</i></span>`;
};
/** Chapters finished: a lamp each. */
const lit = ({ moment, chapter }: StoryNow) =>
  moment === "done" ? chapter.order : chapter.order - 1;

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
  `<span class="story-card-night">${nightPicture()}</span>${nightLamps(lit(now), now.moment !== "done")}<span class="story-card-words"><b>${esc(t("storymap.kicker"))}</b>${at(now)}</span>${now.isNew ? newTag() : ""}`;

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
  readyChapterScene(now.chapter);
  const label = storyCardLabel(now);
  if (card.getAttribute("aria-label") !== label) {
    card.setAttribute("aria-label", label);
    card.title = label;
  }
  card.dataset.moment = now.moment;
  const panel = panelAsked();
  if (panel) {
    card.dataset.panel = layer.dataset.storyPanel = panel;
    setInner(card, panelMarkup(panel, now));
  } else setInner(card, storyCardMarkup(now));
  return changed;
}
