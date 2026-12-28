/**
 * A chapter's stamp (docs/story-rewards.md, "The chapter stamp"): its
 * Keeper's note in a ring. One drawing for the World Notebook and the
 * player card; styles: themes/poster/story-stamp.css.
 */
import type { StoryChapterState } from "../../../../packages/shared/src/story/progress";
import type { ChapterStamp } from "../../../../packages/shared/src/story/stamps";
import { t } from "../i18n";
import { esc } from "../ui/components";
import { regionColor } from "./world/region-look";
import { noteOf, regionName } from "./world/region-words";

/**
 * Not earned (a dashed ring), earned (the Keeper's colour), or gold: with a
 * star on it, since two Keepers are near gold themselves.
 */
export type StampLook = "empty" | "earned" | "gold";

const LOOK: Record<StampLook, string> = {
  empty: "is-empty",
  earned: "is-earned",
  gold: "is-gold",
};
const STAR =
  '<svg class="story-stamp-star" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 4l3 6.6 7.1.8-5.3 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7L3.9 11.4l7.1-.8z"/></svg>';

/** Two full-width characters (Japanese "ファ"): twice as wide as "DO". */
const WIDE = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]{2}/;

/**
 * The look a chapter's stamp has in the player's own story: the player
 * card's rule (shared/story/stamps.ts), read from the same claims. The last
 * chest is the one for every star (chests rise in the catalog).
 */
export function stampLook(
  state: Pick<StoryChapterState, "done" | "chests">,
): StampLook {
  if (!state.done) return "empty";
  return state.chests.at(-1)?.claimed ? "gold" : "earned";
}

export function stampMark(order: number, look: StampLook, className = "") {
  const note = noteOf(order);
  const classes = [
    "story-stamp",
    LOOK[look],
    WIDE.test(note) ? "is-wide" : "",
    className,
  ].filter(Boolean);
  return `<span class="${classes.join(" ")}" style="--k:${regionColor(order)}"><b>${esc(note)}</b>${look === "gold" ? STAR : ""}</span>`;
}

/** The stamps a player earned, on their card; nothing before the first. */
export function cardStamps(stamps: readonly ChapterStamp[] | undefined) {
  if (!stamps?.length) return "";
  const items = stamps
    .map(({ order, gold }) => {
      const label = t(gold ? "storymap.stamp.gold" : "storymap.stamp.earned", {
        region: regionName(order),
      });
      return `<li title="${esc(label)}" aria-label="${esc(label)}">${stampMark(order, gold ? "gold" : "earned")}</li>`;
    })
    .join("");
  return `<ul class="pf-stamps" aria-label="${esc(t("storymap.stamp.list"))}">${items}</ul>`;
}
