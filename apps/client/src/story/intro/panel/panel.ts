/**
 * Three designs for the Lobby's story panel, side by side until one is
 * chosen: which one shows is `ea-story-panel` on the device (a, b or c), in
 * a development build only; without it the card is lobby-card.ts's own.
 *
 * a: the Journey star's size, the chapter's place and its leads' faces.
 * b: a poster of the chapter, with its title and where you are.
 * c: a pop-up book on a table, open at the chapter.
 *
 * Pictures: scripts/story-lobby-panel/. Styles:
 * themes/poster/story-panel.css.
 */
import { t } from "../../../i18n";
import { menuIcon } from "../../../menu-icons";
import { newTag } from "../../../new-marks/marks";
import { esc } from "../../../ui/components";
import { chapterTitle } from "../../world/region-words";
import { leadPicture } from "../chapter-window";
import type { StoryNow } from "../story-now";

export type PanelDesign = "a" | "b" | "c";

const PAINTED = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export function panelAsked(): PanelDesign | undefined {
  if (!import.meta.env.DEV) return;
  const asked = localStorage.getItem("ea-story-panel");
  return asked === "a" || asked === "b" || asked === "c" ? asked : undefined;
}

/** The chapter's picture; the whole island once all of it is done. */
const picture = (kind: "place" | "book", { moment, chapter }: StoryNow) =>
  `<img class="stp-picture" src="${PAINTED[`./painted/${kind}-${moment === "done" ? "done" : chapter.id}.webp`]}" alt="" decoding="sync" draggable="false">`;

const leads = ({ chapter }: StoryNow) =>
  `<span class="stp-leads">${chapter.leads
    .slice(0, 2)
    .map((id) => `<span class="stp-lead">${leadPicture(id)}</span>`)
    .join("")}</span>`;

const stars = ({ moment, stars }: StoryNow, count = `${stars.won}`) =>
  moment === "before"
    ? ""
    : `<span class="stp-stars">${menuIcon("star")}<i>${count}</i></span>`;

/** Where you are, in the fewest words. */
const at = ({ moment, stage, chapter }: StoryNow) =>
  moment === "stage"
    ? t("storyintro.card.stage", { n: stage!.n })
    : t("storyintro.card.chapter", { n: chapter.order });

const name = () => `<b class="stp-name">${esc(t("storymap.kicker"))}</b>`;
const mark = (now: StoryNow) => (now.isNew ? newTag() : "");

/** The star's own size: the place, the faces, the story's name. */
const small = (now: StoryNow) =>
  `<span class="stp-small"><span class="stp-window">${picture("place", now)}</span>${now.moment === "done" ? "" : leads(now)}<span class="stp-foot">${name()}</span>${stars(now)}</span>`;

function poster(now: StoryNow) {
  const { moment, chapter } = now;
  const title =
    moment === "before"
      ? t("storymap.title")
      : moment === "done"
        ? t("storyintro.card.done")
        : chapterTitle(chapter.order);
  const line =
    moment === "before"
      ? t("storyintro.start")
      : moment === "chapter"
        ? t("storyintro.card.next", { n: chapter.order })
        : moment === "stage"
          ? at(now)
          : "";
  // A stage and its stars; a new chapter's own line; at the end, how many
  // stars are still out there.
  const foot =
    moment === "done"
      ? stars(now, `${now.stars.won}/${now.stars.of}`)
      : `<i class="stp-at">${esc(line)}</i>${moment === "stage" ? stars(now) : ""}`;
  return `<span class="stp-poster"><span class="stp-window">${picture("place", now)}</span>${moment === "done" ? "" : leads(now)}<em class="stp-title">${esc(title)}</em><span class="stp-top">${name()}${mark(now)}</span><span class="stp-foot">${foot}</span></span>`;
}

const book = (now: StoryNow) =>
  `<span class="stp-book">${picture("book", now)}${leads(now)}${name()}<i class="stp-at">${esc(at(now))}</i>${stars(now)}</span>`;

/** The poster and the book are too tall for a party's corner: the small one
 *  stands in for them there (story-panel.css shows one of the two). */
export function panelMarkup(design: PanelDesign, now: StoryNow) {
  const large = { a: "", b: poster(now), c: book(now) }[design];
  return large + small(now) + mark(now);
}
