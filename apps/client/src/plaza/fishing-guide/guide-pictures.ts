/**
 * The fishing guide's pictures, taken from the game itself by
 * scripts/fishing-guide/ (docs/fishing-guide.md) with no word in them. They
 * load with the Plaza's own (plaza-screen.ts), so no card opens empty.
 */
import { pictureLoader } from "../picture-loader";

export type GuidePicture = "cast" | "bite" | "fight" | "catch";

/** Each picture's address, by its file (Vite fills them in). */
const FILES = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
/** All of them, to download ahead (plaza-screen.ts plazaFiles). */
export const guideFiles = () => Object.values(FILES);

export function guidePicture(name: GuidePicture): string {
  const url = FILES[`./painted/fishing-guide-${name}.webp`];
  if (!url)
    throw new Error(`the fishing guide has no picture "${name}" in painted/`);
  return url;
}

let ready: Promise<void> | undefined;
/** Load every picture (once). Resolves when all settled, loaded or not. */
export function guidePicturesReady(): Promise<void> {
  const load = pictureLoader();
  return (ready ??= Promise.all(Object.values(FILES).map(load)).then(
    () => undefined,
  ));
}
