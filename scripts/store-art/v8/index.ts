/**
 * The v8 store art, "Open-mic night" (the owner's pick, 15 Dec): the App
 * Store header (21:9) and search results (3:2) art
 * (docs/store/creative-assets.md). It draws the game's own champions, pets
 * and tokens in vectors, keeps its key characters in Apple's safe area, cuts
 * no character at the canvas edge and carries no words.
 */
import { guide, type Format } from "../v7/kit";
import { spotlight } from "./spotlight";

export const isV8 = (art: string) => art === "v8";
/** The key art for one placement; guides draws Apple's art safe area on it. */
export const keyArtV8 = (f: Format, guides = false) =>
  spotlight(f) + (guides ? guide(f.safe) : "");
