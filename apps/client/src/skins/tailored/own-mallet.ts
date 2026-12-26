import { line, type Pt } from "../../champion-redesign/kit";
import { closedOn, type ClosedPaw } from "./closed-paw";
import type { TailoredLayer } from "./types";

/**
 * Astrabun's own mallet, kept with a sleeve: it stands up past the cuff, which
 * would leave only the paw. Of the handle, what is below the cuff goes with the
 * paw that is drawn anew.
 */
export const MALLET = "M138 40V136H220V40Z";
/** The same in profile, where it is held out before the body. */
export const MALLET_AHEAD = "M0 90V170H80V90Z";
export interface PawOnMallet extends Pick<
  ClosedPaw,
  "fur" | "at" | "lean" | "wrist"
> {
  ink: string;
  /** The handle as the skin paints it: its wood, and the shade along it. */
  wood: { base: string; ink: string };
  /**
   * The part drawn anew, down to its foot. Where a cuff is too narrow to hide
   * its beginning it lies on the mallet's own line, (154.7 113.3) to
   * (133.7 164.6), and begins above the cut.
   */
  handle: readonly [from: Pt, foot: Pt];
}
const drawn = ({ ink, wood, handle: [[x, y], [fx, fy]] }: PawOnMallet) => {
  const d = `M${x} ${y}L${fx} ${fy}`;
  return (
    line(d, ink, 9.4) +
    line(d, wood.base, 5.4) +
    line(`M${x + 1.8} ${y}L${fx + 1.8} ${fy}`, wood.ink, 1.6, 0.35)
  );
};
/** From the front: its paw closed on the handle, the right way round. */
export const malletInPaw = (paw: PawOnMallet): TailoredLayer =>
  closedOn(
    { dir: "down", arm: "armR" },
    { ...paw, size: 1.05, forearm: MALLET, behindCuff: true },
    () => drawn(paw),
  );
