/**
 * The v8 store art: three directions for the App Store header (21:9) and
 * search results (3:2), for the owner to pick from
 * (docs/store/creative-assets.md). Each draws the game's own champions,
 * pets and tokens in vectors, keeps its key characters in Apple's safe
 * area, cuts no character at the canvas edge and carries no words.
 */
import { guide, type Format } from "../v7/kit";
import { buddies } from "./buddies";
import { podium } from "./podium";
import { spotlight } from "./spotlight";

const DIRECTIONS: Record<string, (f: Format) => string> = {
  v8a: spotlight,
  v8b: podium,
  v8c: buddies,
};
export const isV8 = (art: string) => art in DIRECTIONS;
/** The key art for one placement; guides draws Apple's art safe area on it. */
export function keyArtV8(art: string, f: Format, guides = false) {
  const draw = DIRECTIONS[art];
  if (!draw)
    throw new Error(
      `store art: no v8 direction "${art}" (have ${Object.keys(DIRECTIONS).join(", ")})`,
    );
  return draw(f) + (guides ? guide(f.safe) : "");
}
