/**
 * The comic's painted scenery, as the game loads it (docs/story-scenery.md):
 * WebP pictures made by scripts/story-paint from scenery/paint/, never
 * painted in the game. `loadPictures` downloads and decodes the ones a
 * comic needs before it opens (nothing is fetched while it plays: CLAUDE.md,
 * "Nothing a match needs is made or fetched in the fight"), and
 * `letPicturesGo` drops them when it closes (docs/story-scenery.md, "Memory").
 */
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

/** Decoded pictures by name, kept while a comic is open. */
const decoded = new Map<string, Promise<HTMLImageElement>>();

/**
 * Hold no picture any longer: one comic's take up to 145 MB decoded, and a
 * fight or the map comes next. Only comics take pictures from here, and one
 * that is opening meanwhile has its own hold on what it asked for.
 */
export const letPicturesGo = () => decoded.clear();

function load(name: string): Promise<HTMLImageElement> {
  let job = decoded.get(name);
  if (!job) {
    const img = new Image();
    img.decoding = "async";
    img.src = pictureUrl(name);
    job = img.decode().then(() => img);
    // A failed load (offline) is asked again the next time it is wanted.
    job.catch(() => decoded.delete(name));
    decoded.set(name, job);
  }
  return job;
}

/**
 * The named pictures, downloaded and decoded. One that fails is left out
 * and named in the console; its layer shows the panel's paper instead.
 */
export async function loadPictures(
  names: Iterable<string>,
): Promise<Map<string, HTMLImageElement>> {
  const wanted = [...new Set(names)];
  const settled = await Promise.allSettled(wanted.map(load));
  const out = new Map<string, HTMLImageElement>();
  settled.forEach((result, i) => {
    if (result.status === "fulfilled") out.set(wanted[i], result.value);
    else
      console.error(
        `story scenery: picture "${wanted[i]}" didn't load: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`,
      );
  });
  return out;
}
