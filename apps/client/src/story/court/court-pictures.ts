/**
 * A story court's pictures (story-courts.ts): fetched and decoded behind the
 * loading screen, drawn into the arena's textures by its paint jobs
 * (court-paint/), then let go.
 */
import { PictureShelf } from "../../art/picture-shelf";
import { pictureUrl } from "../comic/scenery/pictures";
import { STORY_COURTS, type StoryCourtId } from "./story-courts";

const shelf = new PictureShelf(pictureUrl);

const ownerOf = (court: StoryCourtId) => `story court "${court}"`;
const picturesOf = (court: StoryCourtId) => {
  const { floor, world, stones, lights } = STORY_COURTS[court];
  return [floor, world, stones.sheet, lights.sheet];
};

/**
 * Whether a court's pictures are all here (or have failed: it then shows
 * plain ground). Asks for those that aren't; ask again next frame.
 */
export const storyCourtLoaded = (court: StoryCourtId) =>
  shelf.ready(picturesOf(court), ownerOf(court));

/** The court is painted (or left): give its pictures' memory back. */
export const dropStoryCourt = (court: StoryCourtId) =>
  shelf.drop(picturesOf(court), ownerOf(court));

/** Draw one of its pictures over (x, y, w, h), or `plain` where it failed. */
export const drawCourtPicture = (
  c: CanvasRenderingContext2D,
  name: string,
  at: { x: number; y: number; w: number; h: number },
  plain?: string,
) => shelf.draw(c, name, at, { plain });
