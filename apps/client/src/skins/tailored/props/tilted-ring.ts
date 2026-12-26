import type { CharacterId } from "@arena/shared";
import { FACE } from "../../../art/creature-scale";
import { REDESIGN_HEAD_SHAPE } from "../../../champion-redesign/head-shape";
import type { Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { outlineSpan } from "../../head-fit";

/**
 * A band worn round the head as one ring, higher over the brow than at the
 * nape, cut from the champion's measured head in each view. The views agree
 * because they are of one ring: what stands over the brow in front is the
 * front end in profile, and the ends seen from the front and from behind are
 * the middle of the profile.
 */
export interface TiltedRing {
  head: CharacterId;
  /** The height of its lower edge over the brow and at the nape (art units). */
  brow: number;
  nape: number;
  /** How tall the band is, and how far its middle stands off the head. */
  tall: number;
  thick: number;
}
/** Points along each edge: an odd number, so that one is the middle. */
const POINTS = 9;
export const MIDDLE = (POINTS - 1) / 2;
/** The band's outline lies on the head's own, not outside it. */
const INSET = 1.2;
/** How far the near side hangs in profile, seen from a little above. */
const SAG = 2.4;

/** The head's sides at height y in the art's units, before its proportions. */
export const sides = (head: CharacterId, dir: RedesignView, y: number) =>
  outlineSpan(
    REDESIGN_HEAD_SHAPE[head][dir],
    FACE.cy + (y - FACE.cy) * FACE.s,
  ).map((x) => FACE.cx + (x - FACE.cx) / FACE.s);

/** The ring's line at every height: `t` from its top (0) to its lower edge (1). */
export const ringEdges =
  (
    { head, brow, nape, tall, thick }: TiltedRing,
    dir: RedesignView,
  ): ((t: number) => Pt[]) =>
  (t) => {
    const up = tall * (1 - t),
      // Rounded off to the head at both edges, so no corner stands out.
      off = thick * Math.sin(Math.PI * t) - INSET;
    const [front, back] = [brow - up, nape - up],
      side = (front + back) / 2;
    // In profile each end is at its own height, on the head as wide as it is there.
    const [startY, endY] = dir === "left" ? [front, back] : [side, side],
      left = sides(head, dir, startY)[0]! - off,
      right = sides(head, dir, endY)[1]! + off;
    const bow = dir === "left" ? SAG : (dir === "down" ? front : back) - side;
    return Array.from({ length: POINTS }, (_, i) => {
      const along = i / (POINTS - 1);
      return [
        left + (right - left) * along,
        startY + (endY - startY) * along + bow * 4 * along * (1 - along),
      ];
    });
  };
