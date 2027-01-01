/**
 * The pictures of the courts modeled in Blender (scripts/court-blender):
 * WebP files in painted/, loaded behind a match's loading screen for its own
 * court alone, drawn into the arena's textures, then let go.
 */
import { PictureShelf } from "../art/picture-shelf";

const URLS = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Every picture there is, by name (`<model>-<part>`). */
export const modeledNames = () =>
  Object.keys(URLS).map((path) =>
    path.slice("./painted/".length, -".webp".length),
  );

export function modeledUrl(name: string) {
  const url = URLS[`./painted/${name}.webp`];
  if (!url)
    throw new Error(
      `no such file in courts/painted; run scripts/court-blender/make.mts`,
    );
  return url;
}

export const modeledPictures = new PictureShelf(modeledUrl);
