/**
 * The close-up's pictures, modeled in Blender (docs/fishing-scene.md), loaded with the
 * Plaza's own (hub-worlds.ts waits for both), so a fight never fetches one.
 */
import { pictureLoader } from "../picture-loader";
import type { PieceId } from "./pieces";

export type Time = "day" | "night";
type Name = `${"sky" | "land" | "water" | PieceId}-${Time}`;

/** Each picture's address, by its file (Vite fills them in). */
const FILES = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
/** All of them, to download ahead (plaza-screen.ts plazaFiles). */
export const fightFiles = () => Object.values(FILES);
const pictures = new Map<string, HTMLImageElement>();
let ready: Promise<void> | undefined;

/** Load every picture (once). Resolves when all settled, loaded or not. */
export function fightPicturesReady(): Promise<void> {
  const load = pictureLoader();
  return (ready ??= Promise.all(
    Object.entries(FILES).map(async ([path, url]) => {
      const img = await load(url);
      if (img)
        pictures.set(path.slice("./painted/plaza-fight-".length, -5), img);
    }),
  ).then(() => undefined));
}
/** A picture by its name; undefined if it didn't load. */
export const fightPicture = (name: Name) => pictures.get(name);
