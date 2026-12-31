/**
 * The story's card on PLAY's mode screen: first (owner, 26 Dec 2026: a small
 * tile in the corner told nobody the mode is there), and the same size as
 * the four beside it (owner, 27 Dec 2026).
 * The chapter's leads on their ground, the story's name, where you are.
 * Styles: themes/poster/story-card.css.
 */
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { newTag } from "../../new-marks/marks";
import { esc } from "../../ui/components";
import { chapterTitle } from "../world/region-words";
import { chapterScene } from "./chapter-window";
import type { StoryNow } from "./story-now";

/** Its lines, for each place a player can be. */
function lines(now: StoryNow): string[] {
  const { order } = now.chapter;
  switch (now.moment) {
    case "before":
      return [t("storyintro.card.invite")];
    case "stage":
      return [
        t("storyintro.card.at", { n: order, stage: now.stage!.n }),
        chapterTitle(order),
      ];
    case "chapter":
      return [t("storyintro.card.next", { n: order }), chapterTitle(order)];
    case "done":
      return [t("storyintro.card.done"), t("storyintro.card.done.line")];
  }
}

/** `why`: why it can't be played now ("Unlocks at level 7"). */
export function storyPlayCard(now: StoryNow, why?: string) {
  const line = (why ? [why] : lines(now))
    .map((l) => `<span>${esc(l)}</span>`)
    .join("");
  const stars =
    now.moment === "before"
      ? ""
      : `<span class="pm-stars">${menuIcon("star")}<b>${now.stars.won}/${now.stars.of}</b></span>`;
  return `<button type="button" class="pm-card is-story" data-play="story" style="--pm:var(--mode-story)"${why ? ' aria-disabled="true"' : ""} aria-describedby="pm-line-story"><span class="pm-art">${chapterScene(now.chapter)}${stars}</span><span class="pm-card-text">${now.isNew && !why ? newTag() : ""}<b class="pm-name">${esc(t("storymap.title"))}</b><span class="pm-tags"><i>${esc(t("storymap.kicker"))}</i></span><small class="pm-line" id="pm-line-story">${line}</small></span></button>`;
}
