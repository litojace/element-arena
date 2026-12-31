import { flat, group, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { star } from "../../stars-stripes/props/star";
import type { Kit } from "../../types";
import { softGlow } from "../props/soft-glow";

const CYAN = "#7df2ff",
  GOLD = "#ffd84a";
interface Clip {
  at: Pt;
  r: number;
  turn: number;
}
/** Under its left ear, the large one shining; out of sight from behind. */
const CLIPS: Record<RedesignView, readonly [Clip, Clip] | null> = {
  down: [
    { at: [129, 61], r: 9.2, turn: 14 },
    { at: [142, 71], r: 5.8, turn: 26 },
  ],
  left: [
    { at: [112, 64], r: 9.4, turn: 10 },
    { at: [125, 72], r: 6, turn: 24 },
  ],
  up: null,
};
const clip = ({ at, r, turn }: Clip, color: string, light: string) =>
  group(
    path(star(r, 0.52), color, ' stroke-linejoin="round"') +
      flat(star(r * 0.48, 0.52), light),
    `translate(${at.join(" ")}) rotate(${turn})`,
  );
/** Two stars clipped in the fur by the ear. */
export const starClips = (k: Kit, dir: RedesignView) => {
  const clips = CLIPS[dir];
  if (!clips) return "";
  const [large, small] = clips;
  return (
    softGlow(
      k,
      { at: large.at, r: 17, color: CYAN },
      clip(large, CYAN, "#ffffff"),
    ) + clip(small, GOLD, "#fff6c8")
  );
};
