// Does the background ever show between a champion's head and its body? At
// every moment of every move, the way from the middle of the body to the
// middle of the head, and a line on either side of it, must be covered by
// some drawn part.
import type { CharacterId } from "@arena/shared";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { everyMoment, VIEWS, type Moment, type View } from "./rig-moments";

export interface Gap {
  view: View;
  move: string;
  /** When in the move it is widest (ms), and how wide (art units). */
  at: number;
  wide: number;
}
/** The middles of body and head, on the art's 200×190 canvas. */
const BODY = [100, 142] as const;
const HEAD = [100, 100] as const;
/** Lines beside the middle one (art units), and the steps along them. */
const BESIDE = [-10, 0, 10];
const STEP = 0.5;

/** The widest bare stretch of the way from body to head (art units). */
function bare({ where, covered }: Moment) {
  let most = 0;
  for (const beside of BESIDE) {
    const [x0, y0] = where("body", [BODY[0] + beside, BODY[1]]),
      [x1, y1] = where("head", [HEAD[0] + beside, HEAD[1]]);
    // The rig draws at half the art's size.
    const long = Math.hypot(x1 - x0, y1 - y0) * 2,
      steps = Math.ceil(long / STEP);
    let run = 0;
    for (let i = 0; i <= steps; i++) {
      const on = i / steps;
      run = covered([x0 + (x1 - x0) * on, y0 + (y1 - y0) * on])
        ? 0
        : run + long / steps;
      most = Math.max(most, run);
    }
  }
  return most;
}

/** Each move that shows a gap, at its widest. */
export async function neckGaps(
  id: CharacterId,
  look: SkinLook | null,
  views: readonly View[] = VIEWS,
): Promise<Gap[]> {
  const worst = new Map<string, Gap>();
  await everyMoment(id, look, views, (moment) => {
    const { view, move, at } = moment,
      key = `${view} ${move}`,
      wide = bare(moment);
    if (wide > (worst.get(key)?.wide ?? 0))
      worst.set(key, { view, move, at, wide });
  });
  return [...worst.values()];
}
