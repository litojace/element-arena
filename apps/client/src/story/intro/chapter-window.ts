/**
 * A chapter's two pictures outside the story: a look at one of its leads
 * (the Lobby's card) and both of them on its ground (PLAY's card). The
 * scenery is cut from the chapter's own comic by scripts/story-windows/;
 * the leads are the game's drawings, so a new chapter needs only its two
 * files. One without them stands on its element's color.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { fighterArt, svgPicture } from "../../fighter-art";
import type { StoryNow } from "./story-now";

const PAINTED = import.meta.glob("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

type Chapter = StoryNow["chapter"];

/** The chapter's painted file, or "" when it has none. */
const painted = (chapter: Chapter, picture: "sky" | "scene") =>
  PAINTED[`./painted/${chapter.id}-${picture}.webp`] ?? "";

const scenery = (chapter: Chapter, picture: "sky" | "scene") => {
  const url = painted(chapter, picture);
  return url
    ? `<img class="sw-scenery" src="${url}" alt="" decoding="async" draggable="false">`
    : "";
};
const field = (chapter: Chapter) =>
  `var(--el-${CHARACTERS[chapter.leads[0]].element.toLowerCase()})`;
/** The whole fighter as one picture, in the game's own look. */
const lead = (id: CharacterId) =>
  svgPicture(`story-window ${id}`, () => fighterArt(id), id);

/** One lead looking out: the second, as the owner picked it (27 Dec 2026). */
export const leadWindow = (chapter: Chapter) =>
  `<span class="sw-window" aria-hidden="true" style="--sw-field:${field(chapter)}">${scenery(chapter, "sky")}${lead(chapter.leads[1] ?? chapter.leads[0])}</span>`;

/** Both leads on the chapter's ground, the second in front on the left. */
export const chapterScene = (chapter: Chapter) =>
  `<span class="sw-scene" aria-hidden="true" style="--sw-field:${field(chapter)}">${scenery(chapter, "scene")}${chapter.leads
    .slice(0, 2)
    .reverse()
    .map((id) => `<span class="sw-lead">${lead(id)}</span>`)
    .join("")}</span>`;
