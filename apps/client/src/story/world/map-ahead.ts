/**
 * The story map's pictures got ahead of the taps that need them, a little at
 * a time and last in the browser's queue (picture-loads.ts): from the Lobby,
 * the clouds, the page the story opens on and the trail Continue leads to
 * (story-ahead.ts asks); from the map, every open chapter's prizes, then its
 * trail.
 */
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../../../../packages/shared/src/story/catalog";
import { comicsRead } from "./comics-read";
import {
  downloadPicture,
  picturesIn,
  type PictureSource,
} from "./picture-loads";
import { prizePictures } from "./prize-tiles";
import { trailPictureFiles } from "./trail/trail-pictures";
import { chapterTurned } from "./trail/trail-turns";
import { worldMarkup } from "./world-map-view";
import {
  firstRegion,
  firstView,
  regionCards,
  type RegionCard,
} from "./world-model";
import { FLIGHT_PICTURES } from "./world-pictures";

const trailOf = ({ status }: RegionCard) =>
  status.kind === "open"
    ? trailPictureFiles(status.chapter.id, chapterTurned(status.state))
    : [];

/** What a player with this story sees first, in the order they need it. */
export function firstPictures(state: StoryState): PictureSource[] {
  const cards = regionCards(state, STORY_CHAPTERS);
  const world = worldMarkup(firstView(cards), cards, {
    leave: "lobby",
    offline: false,
    state,
    catalog: STORY_CHAPTERS,
    read: comicsRead(),
  });
  const next = cards.find((c) => c.region.order === firstRegion(cards));
  return [
    ...FLIGHT_PICTURES,
    ...picturesIn(world),
    ...(next ? trailOf(next) : []),
  ];
}

/**
 * What the open chapters show, from `region` on, for as long as `wanted`:
 * their prizes' small pictures together (prize-tiles.ts; read in `host`),
 * then their trails' paintings, one after another.
 */
export async function downloadChapters(
  host: HTMLElement,
  cards: readonly RegionCard[],
  region: number,
  wanted: () => boolean,
) {
  const last = (c: RegionCard) => (c.region.order < region ? 1 : 0);
  const open = [...cards]
    .filter((c) => c.status.kind === "open")
    .sort((a, b) => last(a) - last(b));
  const chapters = open.flatMap(({ status }) =>
    status.kind === "open" ? [status.chapter] : [],
  );
  await Promise.all(prizePictures(host, chapters).map(downloadPicture));
  for (const picture of open.flatMap(trailOf))
    if (wanted()) await downloadPicture(picture);
}
