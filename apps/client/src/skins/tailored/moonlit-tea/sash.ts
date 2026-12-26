import { smooth, type Pt } from "../../../champion-redesign/kit";
import type { Piece } from "../types";
import { BLOSSOM } from "./cloth";

/**
 * The obi passed round what the champion carries on its back (a shell, a
 * boulder, moss): the run of its middle over it, from edge to edge, from behind
 * and in profile.
 */
export type SashRuns = Record<"up" | "left", readonly Pt[]>;
const WIDTH = 8.6;
/** Cut square at its ends, which go round the edge. */
const strip = (d: string, color: string, width: number, down = 0, alpha = 1) =>
  `<path d="${d}" transform="translate(0 ${down})" fill="none" stroke-linecap="butt" stroke="${color}" stroke-width="${width}" stroke-opacity="${alpha}"/>`;
export const sash =
  (ink: string, run: readonly Pt[]): Piece =>
  () => {
    const d = smooth(run, false);
    return (
      strip(d, ink, WIDTH + 4.2) +
      strip(d, BLOSSOM.base, WIDTH) +
      strip(d, BLOSSOM.deep, 2.6, 2.6, 0.45) +
      strip(d, BLOSSOM.light, 1.3, -1.8, 0.85)
    );
  };
