/**
 * A story court's pictures (story-courts.ts): fetched and decoded behind the
 * loading screen, drawn into the arena's textures by its paint jobs
 * (court-paint/), then let go.
 */
import { pictureReady } from "../../art/picture-ready";
import { pictureUrl } from "../comic/scenery/pictures";
import { STORY_COURTS, type StoryCourtId } from "./story-courts";

type Picture = HTMLImageElement | "failed";
/** By picture name: decoded and waiting for its paint job, or failed. */
const loaded = new Map<string, Picture>();
const loading = new Set<string>();

const picturesOf = (court: StoryCourtId) => {
  const { floor, world, stones, lights } = STORY_COURTS[court];
  return [floor, world, stones.sheet, lights.sheet];
};

async function load(name: string, court: StoryCourtId) {
  loading.add(name);
  const image = new Image();
  image.decoding = "async";
  let got: Picture = image;
  try {
    image.src = pictureUrl(name);
    await pictureReady(image);
  } catch (error) {
    got = "failed";
    console.error(
      `story court "${court}": picture "${name}" didn't load: ${error instanceof Error ? error.message : String(error)}; its plain ground shows instead`,
    );
  }
  loading.delete(name);
  loaded.set(name, got);
}

/**
 * Whether a court's pictures are all here (or have failed: it then shows
 * plain ground). Asks for those that aren't; ask again next frame.
 */
export function storyCourtLoaded(court: StoryCourtId) {
  const missing = picturesOf(court).filter((name) => !loaded.has(name));
  for (const name of missing) if (!loading.has(name)) void load(name, court);
  return missing.length === 0;
}

/** The court is painted (or left): give its pictures' memory back. */
export function dropStoryCourt(court: StoryCourtId) {
  for (const name of picturesOf(court)) loaded.delete(name);
}

/** Draw one of its pictures over (x, y, w, h), or `plain` where it failed. */
export function drawCourtPicture(
  c: CanvasRenderingContext2D,
  name: string,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  plain?: string,
) {
  const picture = loaded.get(name);
  if (picture instanceof HTMLImageElement) {
    c.imageSmoothingQuality = "high";
    c.drawImage(picture, x, y, w, h);
  } else if (plain) {
    c.fillStyle = plain;
    c.fillRect(x, y, w, h);
  }
}
