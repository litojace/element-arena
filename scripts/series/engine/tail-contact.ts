/** The shade a tail leaves where it lies on something. */
import type { Ground, Station } from "./tail-chain";

/** So near what it lies on, in art units, it leaves its shadow there. */
const TOUCHES = 3;
/** Dark right under what lies on something, the pen at its root. */
export function drawContact(
  c: CanvasRenderingContext2D,
  chain: readonly Station[],
  { under, ends = Infinity }: Ground,
) {
  c.save();
  for (const { x, y, half } of chain) {
    const off = under - y - half;
    if (off > TOUCHES || x > ends) continue;
    // (Soft all round: one beside the other, hard ones would end in a line.)
    const dark = 0.05 * (1 - Math.max(0, off) / TOUCHES),
      wide = half * 1.3;
    c.save();
    c.translate(x, under - 0.6);
    c.scale(1, 0.24);
    const soft = c.createRadialGradient(0, 0, wide * 0.3, 0, 0, wide);
    soft.addColorStop(0, `rgba(40,18,10,${dark})`);
    soft.addColorStop(1, "rgba(40,18,10,0)");
    c.fillStyle = soft;
    c.fillRect(-wide, -wide, wide * 2, wide * 2);
    c.restore();
  }
  c.restore();
}
