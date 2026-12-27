/**
 * The story's card on PLAY's mode screen: first, and the widest (owner,
 * 26 Dec 2026: a small tile in the corner told nobody the mode is there).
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

/** Its second tag and its line, for each place a player can be. */
function words(now: StoryNow): { tag?: string; line: string } {
  const { order } = now.chapter;
  switch (now.moment) {
    case "before":
      return { line: t("storyintro.card.invite") };
    case "stage":
      return {
        tag: t("storyintro.card.at", { n: order, stage: now.stage!.n }),
        line: chapterTitle(order),
      };
    case "chapter":
      return {
        tag: t("storyintro.card.next", { n: order }),
        line: chapterTitle(order),
      };
    case "done":
      return {
        tag: t("storyintro.card.done"),
        line: t("storyintro.card.done.line"),
      };
  }
}

/** `why`: why it can't be played now ("Unlocks at level 7"). */
export function storyPlayCard(now: StoryNow, why?: string) {
  const { tag, line } = words(now);
  const stars =
    now.moment === "before"
      ? ""
      : `<span class="pm-stars">${menuIcon("star")}<b>${now.stars.won}/${now.stars.of}</b></span>`;
  return `<button type="button" class="pm-card is-story" data-play="story" style="--pm:var(--mode-story)"${why ? ' aria-disabled="true"' : ""} aria-describedby="pm-line-story"><span class="pm-art">${chapterScene(now.chapter)}${stars}</span><span class="pm-card-text">${now.isNew && !why ? newTag() : ""}<b class="pm-name">${esc(t("storymap.title"))}</b><span class="pm-tags"><i>${esc(t("storymap.kicker"))}</i>${tag ? `<i>${esc(tag)}</i>` : ""}</span><small class="pm-line" id="pm-line-story">${esc(why ?? line)}</small></span></button>`;
}
