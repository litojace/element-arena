/**
 * The story's pictures outside the story: a chapter's two leads on its
 * ground (PLAY's card), and the premiere's night (the Lobby's card). Both
 * are cut from the comics' own scenery by scripts/story-windows/; the leads
 * are the game's drawings, so a new chapter needs only its one file. One
 * without it stands on its element's color.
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

/** A painted file, or nothing when there is none. */
const scenery = (name: string) => {
  const url = PAINTED[`./painted/${name}.webp`];
  return url
    ? `<img class="sw-scenery" src="${url}" alt="" decoding="async" draggable="false">`
    : "";
};
const field = (chapter: Chapter) =>
  `var(--el-${CHARACTERS[chapter.leads[0]].element.toLowerCase()})`;
/** The whole fighter as one picture, in the game's own look. */
const lead = (id: CharacterId) =>
  svgPicture(`story-window ${id}`, () => fighterArt(id), id);

/** The sky the premiere plays under. */
export const nightPicture = () => scenery("night");

/** Both leads on the chapter's ground, the second in front on the left. */
export const chapterScene = (chapter: Chapter) =>
  `<span class="sw-scene" aria-hidden="true" style="--sw-field:${field(chapter)}">${scenery(`${chapter.id}-scene`)}${chapter.leads
    .slice(0, 2)
    .reverse()
    .map((id) => `<span class="sw-lead">${lead(id)}</span>`)
    .join("")}</span>`;
