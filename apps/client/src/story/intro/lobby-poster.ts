/**
 * What the Lobby's story card shows (lobby-card.ts; of three designs the
 * owner chose this one, 31 Dec 2026: "chọn B"): a poster of the chapter you
 * are in, with its place, its two leads, its title and where you are. Where
 * the poster has no room (a party, a new player's guide) the small one
 * stands in: the star's size, the story's name and your stars. Both are in
 * the markup and themes/poster/story-lobby-card.css shows one.
 */
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { newTag } from "../../new-marks/marks";
import { esc } from "../../ui/components";
import { chapterTitle } from "../world/region-words";
import { leadFigure, placePicture } from "./chapter-window";
import type { StoryNow } from "./story-now";

const place = (now: StoryNow) =>
  `<span class="stp-window">${placePicture(now)}</span>`;
/** The chapter's two; nobody stands before the whole island. */
const leads = ({ moment, chapter }: StoryNow) =>
  moment === "done"
    ? ""
    : `<span class="stp-leads">${chapter.leads.slice(0, 2).map(leadFigure).join("")}</span>`;
const name = () => `<b class="stp-name">${esc(t("storymap.kicker"))}</b>`;
const mark = (now: StoryNow) => (now.isNew ? newTag() : "");
const stars = (count: string | number) =>
  `<span class="stp-stars">${menuIcon("star")}<i>${count}</i></span>`;
const line = (words: string) => `<i class="stp-at">${esc(words)}</i>`;

/** The poster's title and what its foot says, for each place a player can
 *  be. Stars only beside a stage, and at the end, where some may be left. */
function words({ moment, chapter, stage, stars: { won, of } }: StoryNow) {
  switch (moment) {
    case "before":
      return { title: t("storymap.title"), foot: line(t("storyintro.start")) };
    case "stage":
      return {
        title: chapterTitle(chapter.order),
        foot: line(t("storyintro.card.stage", { n: stage!.n })) + stars(won),
      };
    case "chapter":
      return {
        title: chapterTitle(chapter.order),
        foot: line(t("storyintro.card.next", { n: chapter.order })),
      };
    case "done":
      return { title: t("storyintro.card.done"), foot: stars(`${won}/${of}`) };
  }
}

function poster(now: StoryNow) {
  const { title, foot } = words(now);
  return `<span class="stp-poster">${place(now)}${leads(now)}<em class="stp-title">${esc(title)}</em><span class="stp-top">${name()}${mark(now)}</span><span class="stp-foot">${foot}</span></span>`;
}
const small = (now: StoryNow) =>
  `<span class="stp-small">${place(now)}${leads(now)}<span class="stp-foot">${name()}</span>${now.moment === "before" ? "" : stars(now.stars.won)}${mark(now)}</span>`;

export const storyPoster = (now: StoryNow) => poster(now) + small(now);
