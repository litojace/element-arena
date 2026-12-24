/**
 * The version 1.1 Reel's still pictures, its cover and its story: which
 * filmed moment each shows, a little lower than in the Reel so the wordmark
 * fits over it, and its words.
 */
import { OUT, shotOf, type Shot, type ShotName } from "./plan";

export type Poster = {
  name: "cover" | "story";
  shot: ShotName;
  /** The filmed frame (30 a second). */
  frame: number;
  shift: Shot["shift"];
  /** Another spot on the court, in place of the shot's: clear behind the wordmark. */
  at?: Shot["at"];
  small: string;
  big: string[];
};
export const POSTERS: Poster[] = [
  {
    name: "cover",
    shot: "supernova",
    frame: 40,
    shift: { x: -2, y: -128 },
    small: "Version 1.1",
    big: ["Win a round,", "go supernova"],
  },
  {
    name: "story",
    shot: "doughnut",
    frame: 40,
    at: [320, 570],
    shift: { x: 0, y: -58 },
    small: "1.1 is on the App Store",
    big: ["Yes, that's", "a doughnut"],
  },
];
export const posterShot = ({ shot, shift, at }: Poster): Shot => ({
  ...shotOf(shot),
  shift,
  ...(at ? { at } : {}),
});
export const pictureOf = ({ name }: Poster) => `${OUT}/posters/${name}.png`;
