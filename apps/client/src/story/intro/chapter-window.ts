/**
 * The story's pictures outside the story: a chapter's two leads on its
 * ground (PLAY's card), and its place seen from its trail (the Lobby's
 * card). Both are cut from the story's own scenery by scripts/story-windows/;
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

/** A painted file, or nothing when there is none. */
const scenery = (name: string) => {
  const url = PAINTED[`./painted/${name}.webp`];
  return url
    ? `<img class="sw-scenery" src="${url}" alt="" decoding="sync" draggable="false">`
    : "";
};
const sceneOf = (chapter: Chapter) => `${chapter.id}-scene`;
/** The ground made ready, kept so the browser doesn't let it go. */
const ready = new Map<string, HTMLImageElement>();
/** Fetch a chapter's ground while the Lobby shows, so PLAY opens with it
 *  instead of a bare field for a moment. */
export function readyChapterScene(chapter: Chapter) {
  const name = sceneOf(chapter);
  const url = PAINTED[`./painted/${name}.webp`];
  if (!url || ready.has(name)) return;
  const picture = new Image();
  picture.src = url;
  ready.set(name, picture);
}
const field = (chapter: Chapter) =>
  `var(--el-${CHARACTERS[chapter.leads[0]].element.toLowerCase()})`;
/** The whole fighter as one picture, in the game's own look. */
const leadPicture = (id: CharacterId) =>
  svgPicture(`story-window ${id}`, () => fighterArt(id), id);

export const leadFigure = (id: CharacterId) =>
  `<span class="sw-lead">${leadPicture(id)}</span>`;

/** The chapter's place; the whole island once all of it is done. */
export const placePicture = ({ moment, chapter }: StoryNow) =>
  scenery(`${moment === "done" ? "world" : chapter.id}-place`);

/** Both leads on the chapter's ground, the second in front on the left. */
export const chapterScene = (chapter: Chapter) =>
  `<span class="sw-scene" aria-hidden="true" style="--sw-field:${field(chapter)}">${scenery(sceneOf(chapter))}${chapter.leads
    .slice(0, 2)
    .reverse()
    .map(leadFigure)
    .join("")}</span>`;
