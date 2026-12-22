/** The moment on the launch Reel's cover, and where its picture is kept. */
import { PICKED } from "./picked";
import { OUT } from "./plan";

export const COVER_SHOT = {
  /** Shadopus's Kraken Grasp closing round Glacelle. */
  dump: PICKED.duel,
  /** The filmed frame (30 a second) and the world height it shows. */
  frame: 78,
  height: 420,
  /** How far below the fighters the picture's middle sits (share of it). */
  down: 0,
};
export const coverFile = (dump: string, frame: number, height: number) =>
  `${OUT}/cover/${dump}-${frame}-${height}.png`;
