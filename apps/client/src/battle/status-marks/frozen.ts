import type { Fx } from "../../fx-engine";
import { iceTones, spike } from "../../fx-bits/crystal";
import { SQ } from "../../ultimate-fx/solids";
import type { Marked } from "./marked";

const ICE = 0x8fdcff;
const TONES = iceTones(ICE);

/** Ice closed round its feet: tall behind it, low in front, so its face and shape stay clear. */
export function iceAtFeet(fx: Fx, m: Marked) {
  const w = m.wide, k = m.lit;
  fx.floorSolid.fillStyle(0x4fa9dc, 0.3 * k).fillEllipse(m.x, m.feetY + 1, 60 * w, 60 * w * SQ * 0.62);
  fx.floorSolid.fillStyle(0xdff5ff, 0.62 * k).fillEllipse(m.x, m.feetY, 52 * w, 52 * w * SQ * 0.62);
  // x, how far in front, height, half width, lean: two clumps, uneven.
  const all = [
    [21, -12, 19, 5.5, 0.26], [27, -8, 15, 4.5, 0.42], [-21, -10, 13, 4.5, -0.3],
    [-26, 5, 21, 5.5, -0.3], [-18, 9, 12, 5, -0.12], [-32, 8, 9, 4, -0.5], [21, 9, 11, 5, 0.24], [28, 6, 7, 3.6, 0.5],
  ] as const;
  for (const [x, dy, high, half, lean] of all) {
    const y = m.feetY + dy * 0.62 * w;
    spike(fx.stand(m.feetY + (dy > 0 ? 9 : -17)), { x: m.x + x * w, y }, high * w * k, half * w, lean, TONES, Math.min(1, k * 2));
  }
}
/** The frost over its body: the rig lays this colour over every part (pose.wash). */
export const frostOver = (lit: number) => ({ color: 0xc4ecff, alpha: 0.34 * lit });
