/**
 * Open a story comic by its id as you (your fighter, in your skin): the
 * one way in for the world map (story/world/) and the dev tool
 * (story-dev.ts). Nothing opens while story screens are off
 * (story-flag.ts).
 */
import { selected } from "../../app/app-state";
import { wornSkin } from "../../fighter-selection";
import { storyScreensAllowed } from "../story-flag";
import { comicClosed } from "../openings/opening-heard";
import { comicById, COMICS } from "./comics";
import { openComic, type ComicResult, type ComicYou } from "./comic-screen";
import type { ComicAudio } from "./comic-sounds";
import type { Comic } from "./comic-types";

/** You in a comic: your fighter (or `champion`), in the skin you wear. */
export const asYou = (champion = selected): ComicYou => ({
  champion,
  skin: wornSkin(champion) ?? null,
});

/** Open this comic as you; rejects with story screens off. */
export async function readAsYou(
  comic: Comic,
  audio?: ComicAudio,
): Promise<ComicResult> {
  if (!storyScreensAllowed())
    return Promise.reject(
      new Error("read-comic: story screens are off in this build"),
    );
  return openComic(comic, asYou(), audio);
}

/** Open the comic `id`; rejects on an id no comic has, or with story screens off. */
export async function readComic(
  id: string,
  audio?: ComicAudio,
): Promise<ComicResult> {
  const comic = comicById(id);
  if (!comic)
    throw new Error(
      `read-comic: no comic "${id}" (have: ${COMICS.map((c) => c.id).join(", ")})`,
    );
  const result = await readAsYou(comic, audio);
  comicClosed(id, result.skipped);
  return result;
}
