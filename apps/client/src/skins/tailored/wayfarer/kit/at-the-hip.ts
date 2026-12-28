import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { satchel, strap } from "./satchel";

/**
 * A satchel that hangs under the hem of a cape, on the champion's left hip: its
 * strap goes up out of sight, so only the two ends of it show.
 */
export interface HipSatchel {
  ink: string;
  size?: number;
  /** How far across and down from where the first one hangs. */
  by?: readonly [x: number, y: number];
  inside?: string;
}
const HANGS: Record<
  RedesignView,
  { at: readonly [number, number]; lean: number; wide: number; run: string }
> = {
  down: { at: [118, 147], lean: -4, wide: 1, run: "M-7 -15V3M7 -15V3" },
  left: { at: [113.6, 146.4], lean: -3, wide: 1, run: "M-7 -14V3M6.6 -14V3" },
  up: { at: [81, 148.4], lean: 4, wide: 0.8, run: "M36 -20L-1 2" },
};
export const hipSatchel = (
  k: Kit,
  dir: RedesignView,
  { ink, size = 1, by: [dx, dy] = [0, 0], inside }: HipSatchel,
) => {
  const { at, lean, wide, run } = HANGS[dir],
    x = at[0] + (dir === "up" ? -dx : dx),
    y = at[1] + dy;
  return (
    `<g transform="translate(${x} ${y})">${strap(run, ink, size < 1 ? 3 : 3.4)}</g>` +
    satchel(k, { at: [x, y], size, wide, lean, inside })
  );
};
