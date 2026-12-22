/** The moment on the launch Reel's cover, and where its picture is kept. */
import { PICKED } from "./picked";
import { OUT } from "./plan";

export const COVER_SHOT = {
  /** Little Pyranda facing Lumiwick, the lantern raid boss. */
  dump: PICKED.raid,
  /** The filmed frame (30 a second) and the world height it shows. */
  frame: 42,
  height: 520,
  /** Whom it frames (ids in the dump: the first fighter is "me"). */
  on: ["me", "raid-boss"],
  /**
   * The camera's step from the middle of them, in world units: a boss is
   * drawn wide and high above the spot it stands on.
   */
  shift: { x: 25, y: -78 },
};
export const coverFile = (dump: string, frame: number, height: number) =>
  `${OUT}/cover/${dump}-${frame}-${height}.png`;
