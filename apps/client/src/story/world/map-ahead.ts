/**
 * The story map's pictures got ahead of the taps that need them, a little at
 * a time and last in the browser's queue (picture-loads.ts): from the Lobby,
 * the clouds, the page the story opens on and the trail Continue leads to
 * (app/story-ahead.ts asks); from the map, every open chapter's trail.
 */
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../../../../packages/shared/src/story/catalog";
import { comicsRead } from "./comics-read";
import {
  downloadPicture,
  picturesIn,
  type PictureSource,
} from "./picture-loads";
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

/** Every open chapter's trail, from `region` on: one picture after another,
 *  for as long as `wanted`. */
export async function downloadTrails(
  cards: readonly RegionCard[],
  region: number,
  wanted: () => boolean,
) {
  const last = (c: RegionCard) => (c.region.order < region ? 1 : 0);
  const pictures = [...cards]
    .sort((a, b) => last(a) - last(b))
    .flatMap(trailOf);
  for (const picture of pictures) if (wanted()) await downloadPicture(picture);
}
