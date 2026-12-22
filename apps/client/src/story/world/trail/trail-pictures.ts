/**
 * The trails' painted pictures, as the game loads them (docs/story-trail.md):
 * WebP made by scripts/trail-paint from trail/paint/, never painted in the
 * game. `loadTrailPictures` downloads and decodes a chapter's pictures, and
 * the comic's clouds and birds its sky borrows (its own place's clouds), before its trail shows
 * (so no ink flashes before the painting), and keeps them for the next
 * look.
 */
import { pictureUrl as comicPictureUrl } from "../../comic/scenery/pictures";

const URLS = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** A chapter's pictures, by layer. */
export interface TrailPictures {
  far: string;
  ground: string;
  clouds: string;
  birds: string;
}

/** The comic's clouds over each chapter's trail: its own place's. */
const CLOUDS: Readonly<Record<string, string>> = {
  c1: "vale-clouds",
  c2: "shallows-clouds",
};

/** The addresses of a chapter's pictures, or null when it has none yet. */
export function trailPictureUrls(chapter: string): TrailPictures | null {
  const far = URLS[`./painted/trail-${chapter}-far.webp`];
  const ground = URLS[`./painted/trail-${chapter}-ground.webp`];
  if (!far || !ground) return null;
  return {
    far,
    ground,
    clouds: comicPictureUrl(CLOUDS[chapter] ?? "vale-clouds"),
    birds: comicPictureUrl("vale-birds"),
  };
}

const decoded = new Map<string, Promise<void>>();

function decode(url: string) {
  let job = decoded.get(url);
  if (!job) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    job = img.decode();
    // A failed load (offline) is asked again the next time it is wanted.
    job.catch(() => decoded.delete(url));
    decoded.set(url, job);
  }
  return job;
}

/**
 * A chapter's pictures downloaded and decoded. Resolves either way: one
 * that fails is named in the console and its layer shows the sky colour.
 */
export async function loadTrailPictures(chapter: string): Promise<void> {
  const urls = trailPictureUrls(chapter);
  if (!urls) {
    console.error(
      `story trail: no painted pictures for chapter "${chapter}"; run scripts/trail-paint`,
    );
    return;
  }
  const settled = await Promise.allSettled(Object.values(urls).map(decode));
  settled.forEach((result, i) => {
    if (result.status === "rejected")
      console.error(
        `story trail: picture ${Object.values(urls)[i]} didn't load (chapter ${chapter})`,
        result.reason,
      );
  });
}
