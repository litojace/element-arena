/**
 * A chapter's stamp (docs/story-rewards.md, "The chapter stamp"): its
 * Keeper's note in a ring. One drawing for the World Notebook and the
 * player card; styles: themes/poster/story-stamp.css.
 *
 * The finale has no Keeper and its note is DO again, as chapter 1's is: its
 * own colour, round it once it is gold, tells them apart. It gives the
 * story's end away: a card shows it only to who has finished it too.
 */
import { FINALE_CHAPTER } from "../../../../packages/shared/src/story/chapters/finale";
import type { StoryChapterState } from "../../../../packages/shared/src/story/progress";
import type { ChapterStamp } from "../../../../packages/shared/src/story/stamps";
import { t, type MessageKey } from "../i18n";
import { esc } from "../ui/components";
import { chapterFinished } from "./finished-chapters";
import { isFinaleRegion, regionColor } from "./world/region-look";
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
  const won = look !== "empty";
  const note = noteOf(order, won);
  const classes = [
    "story-stamp",
    LOOK[look],
    WIDE.test(note) ? "is-wide" : "",
    className,
  ].filter(Boolean);
  return `<span class="${classes.join(" ")}" style="--k:${regionColor(order, won)}"><b>${esc(note)}</b>${look === "gold" ? STAR : ""}</span>`;
}

/** The line beside it in the Notebook: what it is, or how to get the next. */
const LINE: Record<StampLook, MessageKey> = {
  empty: "storymap.book.stamp.todo",
  earned: "storymap.book.stamp.earned",
  gold: "storymap.book.stamp.gold",
};
export const stampLine = (order: number, look: StampLook) =>
  t(
    look === "empty" && isFinaleRegion(order)
      ? "storymap.book.stamp.todoFinale"
      : LINE[look],
  );

/** What a card's stamp says aloud; the finale has no Keeper to have beaten. */
function stampLabel({ order, gold }: ChapterStamp) {
  const region = regionName(order, true);
  if (gold) return t("storymap.stamp.gold", { region });
  return isFinaleRegion(order)
    ? region
    : t("storymap.stamp.earned", { region });
}

/** Whether this player may see that stamp, on anybody's card. */
const stampShown = ({ order }: ChapterStamp) =>
  !isFinaleRegion(order) || chapterFinished(FINALE_CHAPTER.id);

/** The stamps a player earned, on their card; nothing before the first. */
export function cardStamps(stamps: readonly ChapterStamp[] | undefined) {
  const shown = stamps?.filter(stampShown);
  if (!shown?.length) return "";
  const items = shown
    .map(({ order, gold }) => {
      const label = stampLabel({ order, gold });
      return `<li title="${esc(label)}" aria-label="${esc(label)}">${stampMark(order, gold ? "gold" : "earned")}</li>`;
    })
    .join("");
  return `<ul class="pf-stamps" aria-label="${esc(t("storymap.stamp.list"))}">${items}</ul>`;
}
