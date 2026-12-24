// How much of the flame on Cindrake's tail another part hides, at the worst
// moment of each move (the owner asked to keep that flame, 22 Dec).
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { tailFlame } from "../../../apps/client/src/champion-redesign/plush/cindrake";
import { everyMoment, type View } from "./rig-moments";

export interface Hidden {
  view: View;
  move: string;
  at: number;
  /** Of the flame's points, the share another part covers. */
  share: number;
}
/** A faint folds the champion up on its own tail. */
const FALLEN = "defeat";

export async function hiddenFlame(
  look: SkinLook | null,
  views: readonly View[],
): Promise<Hidden[]> {
  const worst = new Map<string, Hidden>();
  await everyMoment("cindrake", look, views, (m) => {
    if (m.move === FALLEN) return;
    const { view, move, at } = m,
      key = `${view} ${move}`,
      points = tailFlame(),
      share =
        points.filter((p) => m.covered(m.where("tail", p), "tail")).length /
        points.length;
    if (share > (worst.get(key)?.share ?? 0))
      worst.set(key, { view, move, at, share });
  });
  return [...worst.values()];
}
