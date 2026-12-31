/**
 * A story prize's picture on its tile (reward-view.ts `.wm-prize.is-item`),
 * however late it comes. A tile's pictures are small (a sticker, a frame's
 * ring), but the browser asked for them only once their page was drawn, in
 * the same queue as the trails' and the comics' paintings: on a slow network
 * the tile stood as an empty dark square for seconds (31 Dec 2026). So the
 * open chapters' are fetched before those paintings (map-ahead.ts), and a
 * tile still waiting for its own says so with a dim gift, then shows it
 * whole, never in pieces. Styles: themes/poster/story-map.css.
 */
import type { StoryChapter } from "../../../../../packages/shared/src/story/types";
import { menuIcon } from "../../menu-icons";
import {
  loadPictures,
  picturesIn,
  picturesLoaded,
  type PictureSource,
} from "./picture-loads";
import { rewardBits } from "./reward-view";

const TILE = ".wm-prize.is-item";
const tilesIn = (root: ParentNode) =>
  Array.from(root.querySelectorAll<HTMLElement>(TILE));

/** The picture files a box's stylesheet puts on it (a frame's ring, its
 *  crest); one written into the stylesheet itself needs no fetching. */
const filesBehind = (style: CSSStyleDeclaration) =>
  Array.from(
    style.backgroundImage.matchAll(/url\("([^"]+)"\)/g),
    ([, src]) => ({
      src,
    }),
  ).filter(({ src }) => !src.startsWith("data:"));

/** Every picture file a tile draws. Read from a tile in the document: a
 *  frame's are in its stylesheet, not in its markup. */
function tilePictures(tile: HTMLElement): PictureSource[] {
  const effects = Array.from(tile.querySelectorAll(".raid-cosmetic-preview"));
  return [
    ...picturesIn(tile.innerHTML),
    ...effects.flatMap((el) =>
      ["::before", "::after"].flatMap((part) =>
        filesBehind(getComputedStyle(el, part)),
      ),
    ),
  ];
}

/** Every picture file these chapters' prizes draw. `host` is in the document
 *  and gets nothing: their tiles stand in it, hidden, only to be read. */
export function prizePictures(
  host: HTMLElement,
  chapters: readonly StoryChapter[],
): PictureSource[] {
  const shelf = document.createElement("div");
  shelf.hidden = true;
  shelf.innerHTML = chapters
    .flatMap((c) => [
      ...c.stages.map((s) => s.firstClear),
      ...c.chests.map((chest) => chest.reward),
    ])
    .map((reward) => rewardBits(reward))
    .join("");
  host.append(shelf);
  const pictures = tilesIn(shelf).flatMap(tilePictures);
  shelf.remove();
  return pictures;
}

/** Each tile in `root` shows its picture once all of it is in, a dim gift
 *  until then (and for good if it can't be had). */
export function showPrizes(root: ParentNode) {
  for (const tile of tilesIn(root)) {
    if (tile.classList.contains("is-coming")) continue;
    const pictures = tilePictures(tile);
    if (picturesLoaded(pictures)) continue;
    tile.classList.add("is-coming");
    const gift = document.createElement("span");
    gift.className = "wm-prize-gift";
    gift.innerHTML = menuIcon("gift");
    tile.append(gift);
    void loadPictures(pictures).then((all) => {
      if (all) tile.classList.replace("is-coming", "is-in");
    });
  }
}
