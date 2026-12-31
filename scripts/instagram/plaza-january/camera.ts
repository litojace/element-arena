/** The picture's place at a moment: still, or on one slow, eased move. */
import type { CameraMove, Place } from "./scene";

const smooth = (k: number) => k * k * k * (k * (6 * k - 15) + 10);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export function viewAt(moves: CameraMove[], t: number) {
  let { middle, scale }: { middle: Place; scale: number } = moves[0];
  for (const m of moves.slice(1)) {
    if (t <= m.at) break;
    const k = smooth(Math.min(1, (t - m.at) / m.over));
    middle = [mix(middle[0], m.middle[0], k), mix(middle[1], m.middle[1], k)];
    // By ratio, so a move closer looks as even as a move away.
    scale = scale * (m.scale / scale) ** k;
  }
  return { middle, scale };
}
