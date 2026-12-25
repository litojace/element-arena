/**
 * The trails' painted pictures, as the game loads them (docs/story-trail.md):
 * WebP made by scripts/trail-paint from trail/paint/, never painted in the
 * game. `loadTrailPictures` downloads and decodes a chapter's pictures, and
 * the comic's clouds and birds its sky borrows (its place's own; none by
 * night), before its trail shows
 * (so no ink flashes before the painting), and keeps them for the next
 * look.
 */
import { pictureReady } from "../../../art/picture-ready";
import { pictureUrl as comicPictureUrl } from "../../comic/scenery/pictures";
import { BEFORE } from "./trail-turns";

const URLS = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** A chapter's pictures, by layer. */
export interface TrailPictures {
  far: string;
  ground: string;
  /** What drifts over the sky; none by night. */
  clouds?: string;
  birds?: string;
}

/** The comic's pictures that move over each chapter's sky. */
const OVERHEAD: Readonly<Record<string, { clouds?: string; birds?: string }>> =
  {
    c1: { clouds: "vale-clouds", birds: "vale-birds" },
    c2: { clouds: "shallows-clouds", birds: "vale-birds" },
    // Night: its moonlit clouds are painted with the sky, no bird is up.
    c3: {},
    // Dusk: its clouds are painted with the sky and the sea, no bird is up.
    c4: {},
    // The Glare: its clouds are washed into the sky, every bird indoors.
    c5: {},
    // Dusk: its smoke is painted with the sky.
    c6: {},
    // Night: the storm is painted with the sky.
    c7: {},
    // Under the ground: no sky at all.
    finale: {},
  };

/**
 * The addresses of a chapter's pictures, or null when it has none yet.
 * `turned`: as its place looks in the end, or before that (trail-turns.ts).
 */
export function trailPictureUrls(
  chapter: string,
  turned: boolean,
): TrailPictures | null {
  const layer = (name: string) => {
    const own = `./painted/trail-${chapter}-${name}`;
    return (
      (turned ? undefined : URLS[`${own}${BEFORE}.webp`]) ?? URLS[`${own}.webp`]
    );
  };
  const far = layer("far");
  const ground = layer("ground");
  if (!far || !ground) return null;
  const { clouds, birds } = OVERHEAD[chapter] ?? {};
  return {
    far,
    ground,
    ...(clouds && { clouds: comicPictureUrl(clouds) }),
    ...(birds && { birds: comicPictureUrl(birds) }),
  };
}

const decoded = new Map<string, Promise<void>>();

function decode(url: string) {
  let job = decoded.get(url);
  if (!job) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    job = pictureReady(img);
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
export async function loadTrailPictures(
  chapter: string,
  turned: boolean,
): Promise<void> {
  const urls = trailPictureUrls(chapter, turned);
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

/**
 * Resolves once a trail on the page can show whole: its pictures loaded,
 * then its own <img>s decoded, since those are what it draws. (The browser
 * drops the copies decoded ahead when others need the room, as a comic does,
 * and the road then stood on a dark screen without its land.) Resolves
 * either way, so a trail never stays hidden: a picture that can't load is
 * already named by loadTrailPictures. `looks`: the ways its place is drawn
 * (`turned`: both, while it turns).
 */
export async function trailPicturesReady(
  view: HTMLElement,
  chapter: string,
  looks: readonly boolean[],
): Promise<void> {
  await Promise.all(looks.map((turned) => loadTrailPictures(chapter, turned)));
  const shown = view.querySelectorAll<HTMLImageElement>(".wt-layer > img");
  await Promise.allSettled(Array.from(shown, (img) => pictureReady(img)));
}
