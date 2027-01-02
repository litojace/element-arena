/**
 * The comic's painted scenery, as the game loads it (docs/story-scenery.md):
 * WebP pictures made by scripts/story-paint from scenery/paint/, never
 * painted in the game. `loadPictures` downloads and decodes the ones a
 * comic needs before it opens (nothing is fetched while it plays: CLAUDE.md,
 * "Nothing a match needs is made or fetched in the fight"), and keeps them
 * for the next opening.
 */
import { pictureReady } from "../../../art/picture-ready";
import { ComicDropped, type Pace } from "../pace";

const URLS = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Every painted picture's name (its file, without `.webp`). */
export const PICTURE_NAMES = Object.keys(URLS).map((path) =>
  path.replace(/^\.\/painted\/|\.webp$/g, ""),
);

/** A painted picture's address, or an error naming what is missing. */
export function pictureUrl(name: string): string {
  const url = URLS[`./painted/${name}.webp`];
  if (!url)
    throw new Error(
      `story scenery: no painted picture "${name}" (have: ${PICTURE_NAMES.join(", ")}); run scripts/story-paint`,
    );
  return url;
}

/** Decoded pictures by name, kept between openings. */
const decoded = new Map<string, Promise<HTMLImageElement>>();

function load(name: string): Promise<HTMLImageElement> {
  let job = decoded.get(name);
  if (!job) {
    const img = new Image();
    // (Its copies on the page too. "async" lets a browser that has dropped
    // the decoded picture show the page before it, on bare paper.)
    img.decoding = "sync";
    // Somebody is waiting for this comic: before what the Lobby fetches ahead.
    img.fetchPriority = "high";
    img.src = pictureUrl(name);
    job = pictureReady(img).then(() => img);
    // A failed load (offline) is asked again the next time it is wanted.
    job.catch(() => decoded.delete(name));
    decoded.set(name, job);
  }
  return job;
}

/**
 * The named pictures, downloaded and decoded. One that fails is left out
 * and named in the console; its layer shows the panel's paper instead.
 * `inTurn` says when each may start (pace.ts); all at once, if not given.
 */
export async function loadPictures(
  names: Iterable<string>,
  inTurn: Pace["fetch"] = (start) => start(),
): Promise<Map<string, HTMLImageElement>> {
  const wanted = [...new Set(names)];
  const settled = await Promise.allSettled(
    wanted.map((name) => inTurn(() => load(name))),
  );
  const out = new Map<string, HTMLImageElement>();
  settled.forEach((result, i) => {
    if (result.status === "fulfilled") out.set(wanted[i], result.value);
    else if (!(result.reason instanceof ComicDropped))
      console.error(
        `story scenery: picture "${wanted[i]}" didn't load: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`,
      );
  });
  return out;
}
