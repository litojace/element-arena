/**
 * A chapter's star chests on its trail (docs/story-rewards.md): a slim bar
 * across the sky under the masthead, the chapter's stars filling it, and
 * a chest at each of the chapter's chest steps (StoryChapter.chests, read
 * from data). A chest still to win is gold, a prize (rule 2); an opened
 * one is cream, got. Tapping a chest picks it as a stop is picked, and the
 * card beside the trail shows what it holds (`chestCard`), with a picture
 * of each item, so players see the prize before they play for it.
 *
 * The bar is fixed to the view: it never pans with the trail, so it never
 * passes over a stop. Styles: themes/poster/story-trail.css (`.wt-chests`)
 * and story-map.css (the card).
 */
import type { StoryChapterState } from "../../../../../packages/shared/src/story/progress";
import type {
  StoryChapter,
  StoryChest,
} from "../../../../../packages/shared/src/story/types";
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { esc } from "../../ui/components";
import { chestArt } from "../chest-art";
import { rewardBlock } from "./reward-view";

/** A picked chest's id on the trail (a stop's is its stage or comic id). */
export const chestPick = (stars: number) => `chest:${stars}`;
/** The chest steps a pick names, or null for a stop. */
export function pickedChest(pick: string | null): number | null {
  const m = /^chest:(\d+)$/.exec(pick ?? "");
  return m ? Number(m[1]) : null;
}

const claimedAt = (state: StoryChapterState, stars: number) =>
  !!state.chests.find((c) => c.stars === stars)?.claimed;

export function chestBarMarkup(
  chapter: StoryChapter,
  state: StoryChapterState,
  picked: string | null,
) {
  if (!chapter.chests.length) return "";
  const most = chapter.chests[chapter.chests.length - 1].stars;
  const fill = Math.min(1, state.stars / most);
  const chosen = pickedChest(picked);
  const chests = chapter.chests
    .map((chest) => {
      const open = claimedAt(state, chest.stars);
      const label = t(open ? "storymap.chest.opened" : "storymap.chest.label", {
        n: chest.stars,
      });
      return `<button type="button" class="wt-chest${open ? " is-open" : ""}${chosen === chest.stars ? " is-picked" : ""}" data-wm-chest="${chest.stars}" style="--at:${Math.round((chest.stars / most) * 1000) / 1000}" aria-pressed="${chosen === chest.stars}" aria-label="${esc(label)}">${chestArt(open)}<b>${chest.stars}</b></button>`;
    })
    .join("");
  return `<div class="wt-chests" role="group" aria-label="${esc(t("storymap.book.chests"))}"><span class="wt-chests-count"><i class="wm-star is-lit" aria-hidden="true"></i><span>${esc(t("storymap.chest.count", { n: state.stars, of: most }))}</span></span><span class="wt-chests-track"><i class="wt-chests-fill" style="--fill:${Math.round(fill * 1000) / 1000}" aria-hidden="true"></i>${chests}</span></div>`;
}

/** A picked chest's card: how far off it is, and what it holds. */
export function chestCard(
  chest: StoryChest,
  state: StoryChapterState,
  kick: string,
  edge: string,
) {
  const open = claimedAt(state, chest.stars);
  const left = Math.max(0, chest.stars - state.stars);
  const line = open
    ? `<p class="wm-line wm-chest-line is-got">${menuIcon("check")}<span>${esc(t("storymap.chest.got"))}</span></p>`
    : `<p class="wm-line wm-chest-line">${esc(t("storymap.chest.toGo", { n: left }))}</p>`;
  return `<aside class="wm-card is-chest" ${edge}>${kick}<h3 class="wm-card-title">${esc(t("storymap.chest.title", { n: chest.stars }))}</h3>${line}${rewardBlock(t("storymap.chest.holds"), chest.reward, open)}</aside>`;
}
