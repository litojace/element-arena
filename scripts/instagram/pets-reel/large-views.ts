/**
 * What large.mjs paints for this film: the Plaza's ground under each gag, as
 * large as the camera ever shows it, and the sprites the gags draw.
 */
import { H, W } from "../christmas-reel/kit";
import { VIEW as G1 } from "./gag1";
import { VIEW as G2 } from "./gag2";
import { VIEW as G3 } from "./gag3";
import { VIEW as G4 } from "./gag4";
import { VIEW as G5 } from "./gag5";
import type { View } from "./plaza";

export type Ground = {
  name: string;
  /** Its corners (world px) and its px for one of the world's. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  scale: number;
};
/** Round a view, `more` to its sides (world px), `zoom` as close as it gets. */
const round = (
  name: string,
  v: View,
  { zoom = 1, right = 2, tall = 2 } = {},
): Ground => ({
  name,
  x0: Math.floor(v.x - W / 2 / v.scale - 2),
  x1: Math.ceil(v.x + W / 2 / v.scale + right),
  y0: Math.floor(v.y - H / 2 / v.scale - tall),
  y1: Math.ceil(v.y + H / 2 / v.scale + tall),
  scale: v.scale * zoom,
});
/** (A function: the gags import the Plaza, which imports this.) */
export const grounds = (): Ground[] => [
  // Gag 1 comes in from the east, further off, and closes in at the bonk.
  round("fountain", G1, { zoom: 1.25, right: 290, tall: 80 }),
  round("stage", G2),
  round("pond", G3),
  round("photo", G4),
  round("pad", G5),
];
export const groundFile = (g: Ground) => `ground-${g.name}.png`;
export const spriteFile = (key: string) =>
  `sprite-${key.replace(/[^a-z0-9]+/gi, "-")}.png`;
